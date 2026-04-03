# GPS Tracking - Quick Reference

## 🚀 Quick Start (2 minutes)

### 1. Import Hook
```tsx
import { useGPSTracking } from '@hooks';
```

### 2. Use in Component
```tsx
const { startTracking, stopTracking, location, isTracking } = useGPSTracking();

return (
  <View>
    <TouchableOpacity onPress={startTracking}>
      <Text>{isTracking ? 'Stop' : 'Start'}</Text>
    </TouchableOpacity>
    
    {location && <Text>Speed: {location.speed} m/s</Text>}
  </View>
);
```

### 3. Access Data
```tsx
const allPoints = await telemetryService.getAllTelemetry();
```

---

## 📍 Core Methods

### useGPSTracking Hook
```tsx
const {
  status,                     // TrackingStatus enum
  location,                   // Current GPSLocation
  error,                      // GPSTrackingError | null
  isTracking,                 // boolean
  sessionDuration,            // seconds
  startTracking,              // () => Promise
  stopTracking,               // () => Promise
  requestPermission,          // () => Promise<boolean>
  getCurrentLocation,         // () => Promise<GPSLocation>
  setConfig,                  // (Partial<Config>) => void
  reset,                      // () => void
} = useGPSTracking({ autoStart?: false, runSessionId?: number });
```

### GPSTrackingService (Direct)
```tsx
import { gpsTrackingService } from '@services';

// Control
gpsTrackingService.startTracking();
gpsTrackingService.stopTracking();
gpsTrackingService.requestLocationPermission();
gpsTrackingService.getCurrentLocation();

// Subscribe
gpsTrackingService.onLocationUpdate(location => {});
gpsTrackingService.onStatusChange(status => {});
gpsTrackingService.onError(error => {});

// Info
gpsTrackingService.getStatus();
gpsTrackingService.getLastLocation();
gpsTrackingService.getSessionDuration();
```

### TelemetryService (Data)
```tsx
import { telemetryService } from '@services';

// Store (automatic from GPS)
await telemetryService.insertTelemetryPoint(lat, lon, speed, timestamp);

// Retrieve
await telemetryService.getAllTelemetry();
await telemetryService.getTelemetryBySession(sessionId);
await telemetryService.getTelemetryByTimeRange(start, end);
```

---

## 🛠️ Common Patterns

### Pattern 1: Simple Tracking
```tsx
const { startTracking, stopTracking, isTracking } = useGPSTracking();

<Button onPress={isTracking ? stopTracking : startTracking}>
  {isTracking ? 'Stop' : 'Start'}
</Button>
```

### Pattern 2: Session Tracking
```tsx
const { location, sessionDuration } = useGPSTracking({
  runSessionId: workoutId
});

<Text>{formatDuration(sessionDuration)}</Text>
<Text>{location?.speed.toFixed(1)} m/s</Text>
```

### Pattern 3: With Error Handling
```tsx
const { error, startTracking } = useGPSTracking();

const handleStart = async () => {
  try {
    await startTracking();
  } catch (err) {
    Alert.alert('Error', err.message);
  }
};

{error && <ErrorBanner message={error.message} />}
```

### Pattern 4: Utilities
```tsx
import {
  calculateDistance,
  calculateAverageSpeed,
  calculateWorkoutSummary,
  formatPace,
} from '@utils';

const points = await telemetryService.getAllTelemetry();
const summary = calculateWorkoutSummary(points, userWeight);

<Text>{summary.distance.toFixed(2)} km</Text>
<Text>Pace: {formatPace(summary.averagePace)}</Text>
```

---

## 🔧 Configuration

### Default Config
```tsx
const config = {
  enableHighAccuracy: true,      // Always true for fitness
  timeout: 15000,                // ms
  maximumAge: 0,                 // Always fresh
  distanceFilter: 0,             // Track all movement
  trackingInterval: 1000,        // 1 second = 1Hz
};
```

### Battery Saver Config
```tsx
setConfig({
  enableHighAccuracy: false,
  trackingInterval: 2000,        // 2 second intervals
  distanceFilter: 5,             // Only if moved 5m
});
```

---

## 📊 Data Types

### GPSLocation
```tsx
{
  latitude: number;              // GPS latitude
  longitude: number;             // GPS longitude
  altitude: number;              // meters
  accuracy: number;              // meters (lower is better)
  speed: number;                 // m/s
  heading: number;               // degrees (0-360)
  timestamp: number;             // Unix timestamp (ms)
}
```

### TrackingStatus
```tsx
enum TrackingStatus {
  IDLE,                          // Not tracking
  REQUESTING_PERMISSION,         // User prompt shown
  PERMISSION_DENIED,             // Blocked by user
  TRACKING,                      // Active tracking
  STOPPED,                       // Stopped by user
  ERROR,                         // Error occurred
}
```

### GPSTrackingError
```tsx
{
  code: string;                  // Error code
  message: string;               // User-friendly message
  nativeCode?: string;           // Platform error code
}
```

---

## 📈 Utilities (26 Functions)

### Distance
```tsx
calculateDistance(lat1, lon1, lat2, lon2)        // km
calculateTotalDistance(points)                    // km
```

### Speed
```tsx
calculateAverageSpeed(points)                    // m/s
getMaxSpeed(points)                              // m/s
getMinSpeed(points)                              // m/s
msTokMh(speedMs)                                 // km/h
msTomph(speedMs)                                 // mph
```

### Pace
```tsx
calculatePace(speedMs)                           // min/km
formatPace(paceMinutes)                          // "06:30"
getAveragePace(points)                           // min/km
```

### Elevation
```tsx
calculateElevationGain(points)                   // meters
calculateElevationLoss(points)                   // meters
```

### Processing
```tsx
smoothPath(points, windowSize)                   // smoothed array
filterByAccuracy(points, maxAccuracy)            // filtered array
```

### Summary
```tsx
calculateWorkoutSummary(points, weight)          // complete stats
```

---

## ⚙️ Setup Checklist

- [ ] `npm install react-native-geolocation-service react-native-permissions --legacy-peer-deps`
- [ ] Add Android permissions to `AndroidManifest.xml`
- [ ] Add iOS descriptions to `Info.plist`
- [ ] Run `cd ios && pod install && cd ..` (if on iOS)
- [ ] Test permission flow
- [ ] Test GPS accuracy
- [ ] Try demo component

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Permission always denied | Check Info.plist/AndroidManifest.xml |
| GPS not working | Enable device GPS, test in open area |
| No data saved | Verify SQLite initialized, check permissions |
| Battery drain | Reduce `trackingInterval`, disable high accuracy |
| Inaccurate locations | Increase timeout, enable high accuracy |

---

## 📚 Full Documentation
- See [GPS_TRACKING_GUIDE.md](GPS_TRACKING_GUIDE.md) for complete API
- See [GPS_IMPLEMENTATION_SUMMARY.md](GPS_IMPLEMENTATION_SUMMARY.md) for overview
- See `src/components/GPSTrackingDemo.tsx` for working example

---

## 💪 Example: Complete Workout Screen

```tsx
import React, { useEffect } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useGPSTracking } from '@hooks';
import { calculateWorkoutSummary, formatDuration, formatPace } from '@utils';
import { telemetryService } from '@services';

export const WorkoutScreen = ({ workoutId }) => {
  const {
    location,
    isTracking,
    sessionDuration,
    startTracking,
    stopTracking,
    error,
  } = useGPSTracking({ runSessionId: workoutId });

  const [summary, setSummary] = React.useState(null);

  // Update summary periodically
  useEffect(() => {
    if (isTracking) {
      const interval = setInterval(async () => {
        const points = await telemetryService.getTelemetryBySession(workoutId);
        if (points.length > 0) {
          setSummary(calculateWorkoutSummary(points, 70)); // 70kg user
        }
      }, 5000); // Update every 5 seconds
      return () => clearInterval(interval);
    }
  }, [isTracking, workoutId]);

  if (error) {
    return <Text>Error: {error.message}</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Workout</Text>

      {/* Duration */}
      <Text style={styles.duration}>{formatDuration(sessionDuration)}</Text>

      {/* Current Stats */}
      {summary && (
        <>
          <Text>{summary.distance.toFixed(2)} km</Text>
          <Text>Pace: {formatPace(summary.averagePace)}</Text>
          <Text>Speed: {summary.averageSpeed.toFixed(2)} m/s</Text>
        </>
      )}

      {/* Start/Stop */}
      <TouchableOpacity
        onPress={isTracking ? stopTracking : startTracking}
      >
        <Text>{isTracking ? 'STOP' : 'START'}</Text>
      </TouchableOpacity>
    </View>
  );
};
```

---

## 🎓 Key Concepts

1. **Hook vs Service**: Use hook in components, service for background logic
2. **1Hz Rate**: Updates every 1 second, configure if needed
3. **Auto Storage**: No manual database calls needed, automatic
4. **Error Doesn't Stop**: DB errors don't interrupt tracking
5. **Memory Safe**: Hook handles cleanup automatically
6. **Async All**: All operations are async/Promise-based

---

**Ready to track workouts!** 🏃‍♂️
