/**
 * GPS Tracking Service
 * Handles location tracking, permissions, and telemetry integration
 * Uses react-native-geolocation-service for accurate GPS data
 */

import { Platform } from 'react-native';
import { PERMISSIONS, RESULTS, check, request } from 'react-native-permissions';
import Geolocation from 'react-native-geolocation-service';
import { telemetryService } from './TelemetryService';

/**
 * GPS Location data structure
 */
export interface GPSLocation {
  latitude: number;
  longitude: number;
  altitude: number;
  accuracy: number;
  speed: number;
  heading: number;
  timestamp: number;
}

/**
 * GPS Tracking Status enumeration
 */
export enum TrackingStatus {
  IDLE = 'IDLE',
  REQUESTING_PERMISSION = 'REQUESTING_PERMISSION',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  TRACKING = 'TRACKING',
  STOPPED = 'STOPPED',
  ERROR = 'ERROR',
}

/**
 * GPS Tracking Error types
 */
export interface GPSTrackingError {
  code: string;
  message: string;
  nativeCode?: string;
}

/**
 * GPS Tracking Configuration
 */
export interface GPSTrackingConfig {
  enableHighAccuracy: boolean;
  timeout: number;
  maximumAge: number;
  distanceFilter: number;
  trackingInterval: number; // milliseconds (1000 = 1Hz)
  runSessionId?: number;
}

/**
 * Default GPS Tracking Configuration
 */
const DEFAULT_CONFIG: GPSTrackingConfig = {
  enableHighAccuracy: true,
  timeout: 15000, // 15 seconds
  maximumAge: 0,
  distanceFilter: 0, // Track all movements
  trackingInterval: 1000, // 1 second = 1Hz
};

class GPSTrackingService {
  private watchId: number | null = null;
  private status: TrackingStatus = TrackingStatus.IDLE;
  private config: GPSTrackingConfig = DEFAULT_CONFIG;
  private listeners: ((location: GPSLocation) => void)[] = [];
  private statusListeners: ((status: TrackingStatus) => void)[] = [];
  private errorListeners: ((error: GPSTrackingError) => void)[] = [];
  private lastLocation: GPSLocation | null = null;
  private sessionStartTime: number | null = null;

  /**
   * Get current tracking status
   */
  getStatus(): TrackingStatus {
    return this.status;
  }

  /**
   * Get last known location
   */
  getLastLocation(): GPSLocation | null {
    return this.lastLocation;
  }

  /**
   * Set GPS tracking configuration
   */
  setConfig(config: Partial<GPSTrackingConfig>): void {
    this.config = { ...this.config, ...config };
    console.log('✓ GPS tracking configuration updated:', this.config);
  }

  /**
   * Check location permission status
   * @returns Promise resolving to permission status
   */
  private async checkLocationPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
        default: null,
      });

      if (!permission) {
        throw new Error('Unsupported platform');
      }

      const status = await check(permission);
      return status === RESULTS.GRANTED;
    } catch (error) {
      console.error('Error checking location permission:', error);
      throw error;
    }
  }

  /**
   * Request location permissions from user
   * @returns Promise resolving to whether permission was granted
   */
  async requestLocationPermission(): Promise<boolean> {
    try {
      this.setStatus(TrackingStatus.REQUESTING_PERMISSION);

      const permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
        default: null,
      });

      if (!permission) {
        throw new Error('Unsupported platform');
      }

      const result = await request(permission);

      if (result === RESULTS.GRANTED) {
        console.log('✓ Location permission granted');
        this.setStatus(TrackingStatus.IDLE);
        return true;
      } else if (result === RESULTS.DENIED) {
        const error: GPSTrackingError = {
          code: 'PERMISSION_DENIED',
          message: 'User denied location permission',
        };
        this.notifyError(error);
        this.setStatus(TrackingStatus.PERMISSION_DENIED);
        return false;
      } else if (result === RESULTS.BLOCKED) {
        const error: GPSTrackingError = {
          code: 'PERMISSION_BLOCKED',
          message: 'Location permission is blocked. Please enable it in settings.',
        };
        this.notifyError(error);
        this.setStatus(TrackingStatus.PERMISSION_DENIED);
        return false;
      }

      return false;
    } catch (error) {
      const gpsError: GPSTrackingError = {
        code: 'PERMISSION_ERROR',
        message: error instanceof Error ? error.message : 'Unknown permission error',
      };
      this.notifyError(gpsError);
      this.setStatus(TrackingStatus.ERROR);
      throw error;
    }
  }

  /**
   * Start GPS tracking with permission check
   * @returns Promise resolving when tracking starts
   */
  async startTracking(): Promise<void> {
    try {
      if (this.watchId !== null) {
        console.log('⊘ Tracking already in progress');
        return;
      }

      console.log('Starting GPS tracking...');

      // Check permissions
      const hasPermission = await this.checkLocationPermission();

      if (!hasPermission) {
        console.log('Location permission not granted, requesting...');
        const granted = await this.requestLocationPermission();

        if (!granted) {
          throw new Error('Location permission not granted');
        }
      }

      this.sessionStartTime = Date.now();
      this.setStatus(TrackingStatus.TRACKING);

      // Start watching position
      this.watchId = Geolocation.watchPosition(
        (position) => {
          this.handleLocationUpdate(position);
        },
        (error) => {
          this.handleLocationError(error);
        },
        {
          enableHighAccuracy: this.config.enableHighAccuracy,
          distanceFilter: this.config.distanceFilter,
        }
      );

      console.log(`✓ GPS tracking started (Watch ID: ${this.watchId})`);
    } catch (error) {
      const gpsError: GPSTrackingError = {
        code: 'START_TRACKING_ERROR',
        message: error instanceof Error ? error.message : 'Failed to start tracking',
      };
      this.notifyError(gpsError);
      this.setStatus(TrackingStatus.ERROR);
      throw error;
    }
  }

  /**
   * Stop GPS tracking
   */
  async stopTracking(): Promise<void> {
    try {
      if (this.watchId === null) {
        console.log('⊘ No active tracking to stop');
        return;
      }

      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
      this.setStatus(TrackingStatus.STOPPED);
      this.sessionStartTime = null;

      console.log('✓ GPS tracking stopped');
    } catch (error) {
      const gpsError: GPSTrackingError = {
        code: 'STOP_TRACKING_ERROR',
        message: error instanceof Error ? error.message : 'Failed to stop tracking',
      };
      this.notifyError(gpsError);
      this.setStatus(TrackingStatus.ERROR);
      throw error;
    }
  }

  /**
   * Handle location update from Geolocation
   * Stores data via TelemetryService
   */
  private async handleLocationUpdate(position: any): Promise<void> {
    try {
      const { coords, timestamp } = position;

      const gpsLocation: GPSLocation = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        altitude: coords.altitude ?? 0,
        accuracy: coords.accuracy ?? 0,
        speed: coords.speed ?? 0,
        heading: coords.heading ?? 0,
        timestamp,
      };

      this.lastLocation = gpsLocation;

      // Notify listeners
      this.notifyListeners(gpsLocation);

      // Store in database via TelemetryService
      try {
        await telemetryService.insertTelemetryPoint(
          gpsLocation.latitude,
          gpsLocation.longitude,
          gpsLocation.speed,
          new Date(gpsLocation.timestamp).toISOString(),
          gpsLocation.altitude,
          gpsLocation.accuracy,
          this.config.runSessionId
        );
      } catch (dbError) {
        console.error('Error storing telemetry point:', dbError);
        // Don't throw - continue tracking even if storage fails
      }
    } catch (error) {
      console.error('Error processing location update:', error);
    }
  }

  /**
   * Handle location error from Geolocation
   */
  private handleLocationError(error: any): void {
    let gpsError: GPSTrackingError;

    if (error.code === 1) {
      gpsError = {
        code: 'PERMISSION_DENIED',
        message: 'Permission denied. Enable location in device settings.',
        nativeCode: error.code,
      };
    } else if (error.code === 2) {
      gpsError = {
        code: 'POSITION_UNAVAILABLE',
        message: 'GPS position unavailable. Ensure GPS is enabled.',
        nativeCode: error.code,
      };
    } else if (error.code === 3) {
      gpsError = {
        code: 'TIMEOUT',
        message: 'Location request timed out. GPS may be slow to acquire.',
        nativeCode: error.code,
      };
    } else {
      gpsError = {
        code: 'UNKNOWN_ERROR',
        message: error.message ?? 'Unknown GPS error occurred',
        nativeCode: error.code,
      };
    }

    console.error('GPS Error:', gpsError);
    this.notifyError(gpsError);
  }

  /**
   * Get current GPS location once
   * @returns Promise resolving to current GPS location
   */
  async getCurrentLocation(): Promise<GPSLocation> {
    return new Promise((resolve, reject) => {
      try {
        Geolocation.getCurrentPosition(
          (position) => {
            const { coords, timestamp } = position;

            const gpsLocation: GPSLocation = {
              latitude: coords.latitude,
              longitude: coords.longitude,
              altitude: coords.altitude ?? 0,
              accuracy: coords.accuracy ?? 0,
              speed: coords.speed ?? 0,
              heading: coords.heading ?? 0,
              timestamp,
            };

            console.log('✓ Current location obtained:', gpsLocation);
            resolve(gpsLocation);
          },
          (error) => {
            const gpsError: GPSTrackingError = {
              code: 'GET_LOCATION_ERROR',
              message: error.message ?? 'Failed to get current location',
              nativeCode: String(error.code),
            };
            console.error('Error getting current location:', gpsError);
            reject(gpsError);
          },
          {
            enableHighAccuracy: this.config.enableHighAccuracy,
            timeout: this.config.timeout,
            maximumAge: this.config.maximumAge,
          }
        );
      } catch (error) {
        const gpsError: GPSTrackingError = {
          code: 'GET_LOCATION_ERROR',
          message: error instanceof Error ? error.message : 'Failed to get location',
        };
        reject(gpsError);
      }
    });
  }

  /**
   * Subscribe to location updates
   * @param callback Function called on each location update
   * @returns Unsubscribe function
   */
  onLocationUpdate(callback: (location: GPSLocation) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((listener) => listener !== callback);
    };
  }

  /**
   * Subscribe to tracking status changes
   * @param callback Function called on status change
   * @returns Unsubscribe function
   */
  onStatusChange(callback: (status: TrackingStatus) => void): () => void {
    this.statusListeners.push(callback);
    return () => {
      this.statusListeners = this.statusListeners.filter(
        (listener) => listener !== callback
      );
    };
  }

  /**
   * Subscribe to GPS errors
   * @param callback Function called on error
   * @returns Unsubscribe function
   */
  onError(callback: (error: GPSTrackingError) => void): () => void {
    this.errorListeners.push(callback);
    return () => {
      this.errorListeners = this.errorListeners.filter((listener) => listener !== callback);
    };
  }

  /**
   * Notify all location update listeners
   */
  private notifyListeners(location: GPSLocation): void {
    this.listeners.forEach((listener) => {
      try {
        listener(location);
      } catch (error) {
        console.error('Error in location listener:', error);
      }
    });
  }

  /**
   * Notify all status change listeners
   */
  private setStatus(status: TrackingStatus): void {
    this.status = status;
    this.statusListeners.forEach((listener) => {
      try {
        listener(status);
      } catch (error) {
        console.error('Error in status listener:', error);
      }
    });
  }

  /**
   * Notify all error listeners
   */
  private notifyError(error: GPSTrackingError): void {
    this.errorListeners.forEach((listener) => {
      try {
        listener(error);
      } catch (error) {
        console.error('Error in error listener:', error);
      }
    });
  }

  /**
   * Get session duration in seconds
   */
  getSessionDuration(): number {
    if (!this.sessionStartTime) {
      return 0;
    }
    return Math.floor((Date.now() - this.sessionStartTime) / 1000);
  }

  /**
   * Reset tracking service
   */
  reset(): void {
    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.listeners = [];
    this.statusListeners = [];
    this.errorListeners = [];
    this.lastLocation = null;
    this.sessionStartTime = null;
    this.status = TrackingStatus.IDLE;
    console.log('✓ GPS Tracking Service reset');
  }
}

// Export singleton instance
export const gpsTrackingService = new GPSTrackingService();

export default GPSTrackingService;
