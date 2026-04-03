/**
 * useGPSTracking Hook
 * React hook for GPS tracking with location permissions
 * Provides easy integration of GPS tracking into React components
 */

import { useEffect, useState, useRef, useCallback } from 'react';
import {
  gpsTrackingService,
  GPSLocation,
  TrackingStatus,
  GPSTrackingError,
  GPSTrackingConfig,
} from '../services/GPSTrackingService';

/**
 * Hook return type
 */
export interface UseGPSTrackingReturn {
  // Status and data
  status: TrackingStatus;
  location: GPSLocation | null;
  error: GPSTrackingError | null;
  isTracking: boolean;
  sessionDuration: number;

  // Control methods
  startTracking: () => Promise<void>;
  stopTracking: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
  getCurrentLocation: () => Promise<GPSLocation>;
  setConfig: (config: Partial<GPSTrackingConfig>) => void;

  // Cleanup
  reset: () => void;
}

/**
 * useGPSTracking Hook
 * Manages GPS tracking state and lifecycle
 *
 * @param autoStart - Automatically start tracking on mount (default: false)
 * @param runSessionId - Optional run session ID for tracking
 * @returns Object with tracking status, location, and control methods
 *
 * @example
 * ```tsx
 * const {
 *   status,
 *   location,
 *   error,
 *   isTracking,
 *   startTracking,
 *   stopTracking
 * } = useGPSTracking({ autoStart: false });
 *
 * return (
 *   <View>
 *     <TouchableOpacity onPress={startTracking}>
 *       <Text>Start Tracking</Text>
 *     </TouchableOpacity>
 *     {location && (
 *       <Text>Lat: {location.latitude}, Lon: {location.longitude}</Text>
 *     )}
 *   </View>
 * );
 * ```
 */
export function useGPSTracking(options: {
  autoStart?: boolean;
  runSessionId?: number;
}): UseGPSTrackingReturn {
  const { autoStart = false, runSessionId } = options;

  const [status, setStatus] = useState<TrackingStatus>(TrackingStatus.IDLE);
  const [location, setLocation] = useState<GPSLocation | null>(null);
  const [error, setError] = useState<GPSTrackingError | null>(null);
  const [sessionDuration, setSessionDuration] = useState(0);

  // Use refs to track subscriptions for cleanup
  const unsubscribeLocation = useRef<(() => void) | null>(null);
  const unsubscribeStatus = useRef<(() => void) | null>(null);
  const unsubscribeError = useRef<(() => void) | null>(null);
  const durationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMounted = useRef(true);

  const isTracking = status === TrackingStatus.TRACKING;

  /**
   * Set up subscriptions to GPS tracking service
   */
  useEffect(() => {
    isMounted.current = true;

    // Subscribe to location updates
    unsubscribeLocation.current = gpsTrackingService.onLocationUpdate((loc: GPSLocation) => {
      if (isMounted.current) {
        setLocation(loc);
      }
    });

    // Subscribe to status changes
    unsubscribeStatus.current = gpsTrackingService.onStatusChange((newStatus: TrackingStatus) => {
      if (isMounted.current) {
        setStatus(newStatus);

        // Update session duration every second when tracking
        if (newStatus === TrackingStatus.TRACKING && !durationInterval.current) {
          durationInterval.current = setInterval(() => {
            if (isMounted.current) {
              setSessionDuration(gpsTrackingService.getSessionDuration());
            }
          }, 1000);
        }

        // Clear interval when stopped
        if (newStatus !== TrackingStatus.TRACKING && durationInterval.current) {
          clearInterval(durationInterval.current);
          durationInterval.current = null;
        }
      }
    });

    // Subscribe to errors
    unsubscribeError.current = gpsTrackingService.onError((err: GPSTrackingError) => {
      if (isMounted.current) {
        setError(err);
      }
    });

    return () => {
      isMounted.current = false;

      // Cleanup subscriptions
      if (unsubscribeLocation.current) {
        unsubscribeLocation.current();
      }
      if (unsubscribeStatus.current) {
        unsubscribeStatus.current();
      }
      if (unsubscribeError.current) {
        unsubscribeError.current();
      }
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
    };
  }, []);

  /**
   * Configure tracking with session ID
   */
  useEffect(() => {
    if (runSessionId) {
      gpsTrackingService.setConfig({ runSessionId });
    }
  }, [runSessionId]);

  /**
   * Auto-start tracking if option is enabled
   */
  useEffect(() => {
    if (autoStart) {
      startTracking().catch((err) =>
        console.error('Failed to auto-start tracking:', err)
      );
    }
  }, [autoStart]);

  /**
   * Start tracking
   */
  const startTracking = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      await gpsTrackingService.startTracking();
    } catch (err) {
      const gpsError: GPSTrackingError = {
        code: 'HOOK_START_ERROR',
        message: err instanceof Error ? err.message : 'Failed to start tracking',
      };
      if (isMounted.current) {
        setError(gpsError);
      }
      throw err;
    }
  }, []);

  /**
   * Stop tracking
   */
  const stopTracking = useCallback(async (): Promise<void> => {
    try {
      await gpsTrackingService.stopTracking();
      if (isMounted.current) {
        setSessionDuration(0);
      }
    } catch (err) {
      const gpsError: GPSTrackingError = {
        code: 'HOOK_STOP_ERROR',
        message: err instanceof Error ? err.message : 'Failed to stop tracking',
      };
      if (isMounted.current) {
        setError(gpsError);
      }
      throw err;
    }
  }, []);

  /**
   * Request location permission
   */
  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      setError(null);
      return await gpsTrackingService.requestLocationPermission();
    } catch (err) {
      const gpsError: GPSTrackingError = {
        code: 'PERMISSION_REQUEST_ERROR',
        message: err instanceof Error ? err.message : 'Failed to request permission',
      };
      if (isMounted.current) {
        setError(gpsError);
      }
      throw err;
    }
  }, []);

  /**
   * Get current location immediately
   */
  const getCurrentLocation = useCallback(async (): Promise<GPSLocation> => {
    try {
      setError(null);
      return await gpsTrackingService.getCurrentLocation();
    } catch (err) {
      const gpsError: GPSTrackingError =
        err instanceof Error
          ? {
              code: 'GET_LOCATION_ERROR',
              message: err.message,
            }
          : (err as GPSTrackingError);

      if (isMounted.current) {
        setError(gpsError);
      }
      throw err;
    }
  }, []);

  /**
   * Update configuration
   */
  const setConfig = useCallback((config: Partial<GPSTrackingConfig>): void => {
    gpsTrackingService.setConfig(config);
  }, []);

  /**
   * Reset tracking service
   */
  const reset = useCallback((): void => {
    gpsTrackingService.reset();
    if (isMounted.current) {
      setStatus(TrackingStatus.IDLE);
      setLocation(null);
      setError(null);
      setSessionDuration(0);
    }
  }, []);

  return {
    status,
    location,
    error,
    isTracking,
    sessionDuration,
    startTracking,
    stopTracking,
    requestPermission,
    getCurrentLocation,
    setConfig,
    reset,
  };
}

export default useGPSTracking;
