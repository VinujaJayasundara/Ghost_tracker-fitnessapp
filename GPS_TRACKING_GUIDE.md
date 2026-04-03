# GPS Tracking Implementation Guide

## Overview

The Ghost-Tracker fitness app includes a production-ready GPS tracking system that captures location data at 1Hz (every 1 second) and stores it in SQLite for offline persistence.

## Architecture

### Components

1. **GPSTrackingService** (`src/services/GPSTrackingService.ts`)
   - Core GPS tracking logic
   - Permission handling
   - Location updates via callbacks
   - Error management
   - Singleton pattern for global access

2. **useGPSTracking Hook** (`src/hooks/useGPSTracking.ts`)
   - React integration
   - State management
   - Automatic cleanup
   - Easy component integration

3. **TelemetryService** (`src/services/TelemetryService.ts`)
   - SQLite database storage
   - Telemetry point persistence
   - Query capabilities

4. **GPSTrackingDemo** (`src/components/GPSTrackingDemo.tsx`)
   - Example UI component
   - Reference implementation

## Setup

### Installation

```bash
npm install react-native-geolocation-service react-native-permissions --legacy-peer-deps
```

### Android Configuration

Add to `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

### iOS Configuration

Add to `Info.plist`:

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>We need your location to track your workout</string>
<key>NSLocationAlwaysUsageDescription</key>
<string>We need your location even when app is in background</string>
```

## Usage

### Basic Usage with Hook

```tsx
import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useGPSTracking } from '@hooks/useGPSTracking';

export const WorkoutScreen = () => {
  const {
    status,
    location,
    isTracking,
    startTracking,
    stopTracking,
  } = useGPSTracking();

  return (
    <View>
      <Text>Status: {status}</Text>
      
      {location && (
        <Text>
          Lat: {location.latitude.toFixed(6)}
          Lon: {location.longitude.toFixed(6)}
          Speed: {location.speed.toFixed(2)} m/s
        </Text>
      )}

      <TouchableOpacity onPress={startTracking}>
        <Text>Start</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={stopTracking}>
        <Text>Stop</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Advanced Usage with Session Tracking

```tsx
import { useGPSTracking } from '@hooks/useGPSTracking';
import { userService } from '@services/index';

export const WorkoutSession = () => {
  const [sessionId, setSessionId] = React.useState<number | undefined>();

  React.useEffect(() => {
    const initSession = async () => {
      const user = await userService.getUser();
      if (user?.id) {
        setSessionId(user.id);
      }
    };
    initSession();
  }, []);

  const {
    location,
    error,
    sessionDuration,
    startTracking,
    stopTracking,
  } = useGPSTracking({ 
    runSessionId: sessionId,
    autoStart: false 
  });

  return (
    <View>
      <Text>Duration: {sessionDuration}s</Text>
      {location && <Text>Speed: {location.speed} m/s</Text>}
      {error && <Text>Error: {error.message}</Text>}
      
      <TouchableOpacity onPress={startTracking}>
        <Text>Start Workout</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Direct Service Access

```tsx
import { gpsTrackingService, TrackingStatus } from '@services/index';

// Start tracking
await gpsTrackingService.startTracking();

// Subscribe to location updates
const unsubscribe = gpsTrackingService.onLocationUpdate((location) => {
  console.log('New location:', location);
});

// Subscribe to status changes
gpsTrackingService.onStatusChange((status) => {
  if (status === TrackingStatus.TRACKING) {
    console.log('Tracking started');
  }
});

// Subscribe to errors
gpsTrackingService.onError((error) => {
  console.error('GPS Error:', error);
});

// Stop tracking and cleanup
await gpsTrackingService.stopTracking();
unsubscribe();
```

## API Reference

### GPSTrackingService

#### Methods

```tsx
// Start and stop tracking
async startTracking(): Promise<void>
async stopTracking(): Promise<void>

// Permission handling
async requestLocationPermission(): Promise<boolean>
private async checkLocationPermission(): Promise<boolean>

// Get location data
async getCurrentLocation(): Promise<GPSLocation>
getLastLocation(): GPSLocation | null

// Configuration
setConfig(config: Partial<GPSTrackingConfig>): void

// Status and metrics
getStatus(): TrackingStatus
getSessionDuration(): number

// Subscriptions
onLocationUpdate(callback): () => void  // Returns unsubscribe function
onStatusChange(callback): () => void
onError(callback): () => void

// Cleanup
reset(): void
```

#### Configuration Options

```tsx
interface GPSTrackingConfig {
  enableHighAccuracy: boolean;    // Default: true
  timeout: number;                // Default: 15000ms
  maximumAge: number;             // Default: 0
  distanceFilter: number;         // Default: 0 (track all movements)
  trackingInterval: number;       // Default: 1000ms (1Hz)
  runSessionId?: number;          // Optional session ID
}
```

#### Data Types

```tsx
interface GPSLocation {
  latitude: number;
  longitude: number;
  altitude: number;
  accuracy: number;               // GPS accuracy in meters
  speed: number;                  // Speed in m/s
  heading: number;                // Direction in degrees
  timestamp: number;              // Unix timestamp
}

enum TrackingStatus {
  IDLE = 'IDLE',
  REQUESTING_PERMISSION = 'REQUESTING_PERMISSION',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  TRACKING = 'TRACKING',
  STOPPED = 'STOPPED',
  ERROR = 'ERROR',
}

interface GPSTrackingError {
  code: string;
  message: string;
  nativeCode?: string;
}
```

### useGPSTracking Hook

#### Parameters

```tsx
interface UseGPSTrackingOptions {
  autoStart?: boolean;      // Auto-start tracking on mount (default: false)
  runSessionId?: number;    // Optional run session ID
}
```

#### Return Values

```tsx
interface UseGPSTrackingReturn {
  // State
  status: TrackingStatus;
  location: GPSLocation | null;
  error: GPSTrackingError | null;
  isTracking: boolean;
  sessionDuration: number;

  // Control methods
  startTracking(): Promise<void>;
  stopTracking(): Promise<void>;
  requestPermission(): Promise<boolean>;
  getCurrentLocation(): Promise<GPSLocation>;
  setConfig(config: Partial<GPSTrackingConfig>): void;
  reset(): void;
}
```

## Error Handling

The system provides comprehensive error handling for:

### Permission Errors
- `PERMISSION_DENIED` - User denied location access
- `PERMISSION_BLOCKED` - Permission blocked in system settings
- `PERMISSION_ERROR` - Generic permission error

### Location Errors
- `POSITION_UNAVAILABLE` - GPS service unavailable or disabled
- `TIMEOUT` - Location request timed out
- `GET_LOCATION_ERROR` - Failed to get current location

### Tracking Errors
- `START_TRACKING_ERROR` - Failed to start tracking
- `STOP_TRACKING_ERROR` - Failed to stop tracking

### Database Errors
- No error thrown for database failures to maintain tracking continuity
- Errors logged to console for debugging

## Data Persistence

Location data is automatically stored in SQLite via TelemetryService:

```tsx
// Retrieve stored telemetry
const allPoints = await telemetryService.getAllTelemetry();

// Get points for specific session
const sessionPoints = await telemetryService.getTelemetryBySession(sessionId);

// Get points in time range
const timeRangePoints = await telemetryService.getTelemetryByTimeRange(
  startTime,
  endTime
);
```

## Performance Considerations

1. **Frequency**: Tracking at 1Hz (1 second intervals) - configurable
2. **Database**: Async SQLite operations don't block UI
3. **Memory**: Uses debouncing and cleanup to prevent memory leaks
4. **Battery**: High accuracy mode consumes more power - adjust as needed

### Optimizing Battery Usage

```tsx
const { setConfig } = useGPSTracking();

// Use balanced mode (less accurate but saves battery)
setConfig({
  enableHighAccuracy: false,
  trackingInterval: 2000, // 2 seconds instead of 1
  distanceFilter: 5, // Only update if moved 5 meters
});
```

## Production Checklist

- [ ] Test permission flows on both Android and iOS
- [ ] Handle permission denial gracefully
- [ ] Test with GPS off/on
- [ ] Monitor battery usage
- [ ] Test in different network conditions
- [ ] Handle background app state
- [ ] Configure appropriate timeout values
- [ ] Test data persistence
- [ ] Validate accuracy metrics
- [ ] Add analytics/logging

## Troubleshooting

### "Permission Denied" Error

1. Check AndroidManifest.xml (Android) or Info.plist (iOS)
2. Run `requestPermission()` before `startTracking()`
3. Verify permissions in device settings

### GPS Not Getting Signal

1. Ensure GPS is enabled on device
2. Check if `enableHighAccuracy` is set to true
3. Increase timeout value
4. Test in open area (away from dense buildings)

### Database Not Storing Data

1. Verify SQLite database is initialized
2. Check for database errors in console
3. Verify `runSessionId` is valid (optional)
4. Check disk space availability

### High Battery Drain

1. Reduce `trackingInterval` (e.g., 2000ms instead of 1000ms)
2. Set `enableHighAccuracy` to false
3. Increase `distanceFilter` to reduce frequency
4. Stop tracking when not needed

## Examples

See `src/components/GPSTrackingDemo.tsx` for a complete example component with:
- Permission handling
- Start/stop tracking
- Current location
- Error display
- Session duration tracking
- Data visualization

## Testing

```tsx
// Mock location updates in tests
jest.mock('react-native-geolocation-service', () => ({
  watchPosition: jest.fn((onSuccess) => {
    setTimeout(() => {
      onSuccess({
        coords: {
          latitude: 40.7128,
          longitude: -74.0060,
          accuracy: 5,
          speed: 2.5,
          altitude: 10,
          heading: 45,
        },
        timestamp: Date.now(),
      });
    }, 0);
    return 1;
  }),
  clearWatch: jest.fn(),
  getCurrentPosition: jest.fn(),
}));
```

## References

- [react-native-geolocation-service](https://github.com/Agontuk/react-native-geolocation-service)
- [react-native-permissions](https://github.com/zoontek/react-native-permissions)
- [MDN: Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
- [Android Location Documentation](https://developer.android.com/training/location)
- [iOS Location Services](https://developer.apple.com/documentation/corelocation)
