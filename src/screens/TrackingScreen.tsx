import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
  Alert,
  SafeAreaView,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { useRunSession, useTelemetry, useUserProfile } from '../database/index';
import { calculateDistance, calculateRII } from '../utils';

// Interface for current location state
interface LocationState {
  latitude: number;
  longitude: number;
  speed: number;
}

// Interface for tracking metrics
interface TrackingMetrics {
  totalDistance: number; // in meters
  currentPace: number; // in seconds per meter
  riiValue: number;
  riiStatus: string;
  elapsedTime: number; // in seconds
}

export const TrackingScreen: React.FC = () => {
  // Database Hooks
  // Using user ID 1 directly from the initial seeded data for demonstration
  const { createSession, endSession } = useRunSession();
  const { addTelemetry } = useTelemetry();
  const { users, fetchUsers } = useUserProfile();

  // State variables
  const [isTracking, setIsTracking] = useState(false);
  const [location, setLocation] = useState<LocationState | null>(null);
  const [metrics, setMetrics] = useState<TrackingMetrics>({
    totalDistance: 0,
    currentPace: 0,
    riiValue: 0,
    riiStatus: 'invalid',
    elapsedTime: 0,
  });
  
  // Refs - using refs to store data without triggering re-renders
  const watchIdRef = useRef<number | null>(null);
  const activeSessionIdRef = useRef<number | null>(null);
  const sessionStartTimeRef = useRef<number | null>(null);
  const telemetryPointsRef = useRef<Array<{ latitude: number; longitude: number; timestamp: number }>>([]);
  const lastCalcTimeRef = useRef<number>(0);

  // Fetch user data to get personal best pace
  useEffect(() => {
    fetchUsers();
  }, []);

  // Request permissions helper
  const requestLocationPermission = async () => {
    if (Platform.OS === 'ios') {
      const auth = await Geolocation.requestAuthorization('whenInUse');
      return auth === 'granted';
    }

    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'Ghost Tracker needs access to your location to track your runs.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return false;
  };

  // Memoized personal best pace - avoid recalculating on every render
  const personalBestPace = useMemo(() => {
    const user = users.find((u) => u.id === 1);
    return user?.personal_best_pace || 0;
  }, [users]);

  // Calculate and update metrics efficiently
  const updateMetrics = (newLatitude: number, newLongitude: number) => {
    if (!sessionStartTimeRef.current) return;

    const currentTime = Date.now();
    const elapsedSeconds = (currentTime - sessionStartTimeRef.current) / 1000;
    const lastPoint = telemetryPointsRef.current[telemetryPointsRef.current.length - 1];

    let totalDistance = 0;

    // Calculate incremental distance from last point
    if (lastPoint) {
      const incrementalDistance = calculateDistance(
        lastPoint.latitude,
        lastPoint.longitude,
        newLatitude,
        newLongitude
      );
      totalDistance = telemetryPointsRef.current.reduce((sum, point, index) => {
        if (index === 0) return 0;
        return sum + calculateDistance(
          telemetryPointsRef.current[index - 1].latitude,
          telemetryPointsRef.current[index - 1].longitude,
          point.latitude,
          point.longitude
        );
      }, 0) + incrementalDistance;
    }

    // Calculate current pace (seconds per meter)
    const currentPace = totalDistance > 0 ? elapsedSeconds / totalDistance : 0;

    // Calculate RII if we have a personal best pace
    let riiValue = 0;
    let riiStatus = 'invalid';
    if (personalBestPace > 0 && currentPace > 0) {
      const riiResult = calculateRII(personalBestPace, totalDistance, elapsedSeconds);
      riiValue = riiResult.rii;
      riiStatus = riiResult.status;
    }

    // Update metrics state (throttled to avoid excessive re-renders)
    const now = Date.now();
    if (now - lastCalcTimeRef.current > 500) { // Update every 500ms max
      setMetrics({
        totalDistance,
        currentPace,
        riiValue,
        riiStatus,
        elapsedTime: elapsedSeconds,
      });
      lastCalcTimeRef.current = now;
    }
  };

  // Start Tracking Logic
  const startTracking = async () => {
    const hasPermission = await requestLocationPermission();
    
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Location permission is required to track your runs.');
      return;
    }

    try {
      // 1. Create a new run session in the tracking database
      const newSessionId = await createSession({
        user_id: 1, // Default seeded user
        total_distance: 0,
        duration: 0,
        average_pace: 0,
        start_time: new Date().toISOString(),
        status: 'active',
      });
      
      // Initialize tracking refs
      activeSessionIdRef.current = newSessionId;
      sessionStartTimeRef.current = Date.now();
      telemetryPointsRef.current = [];
      lastCalcTimeRef.current = 0;
      
      setIsTracking(true);
      setMetrics({
        totalDistance: 0,
        currentPace: 0,
        riiValue: 0,
        riiStatus: 'invalid',
        elapsedTime: 0,
      });

      // 2. Start GPS location tracking
      watchIdRef.current = Geolocation.watchPosition(
        async (position) => {
          const { latitude, longitude, speed, altitude, accuracy } = position.coords;
          
          // Update location state for display
          setLocation({
            latitude,
            longitude,
            speed: speed && speed > 0 ? speed : 0, 
          });

          // Store telemetry point in ref
          telemetryPointsRef.current.push({
            latitude,
            longitude,
            timestamp: position.timestamp,
          });

          // Calculate and update metrics efficiently
          updateMetrics(latitude, longitude);

          // Insert coordinates and metrics into the SQLite telemetry table
          if (activeSessionIdRef.current) {
            await addTelemetry({
              run_session_id: activeSessionIdRef.current,
              latitude,
              longitude,
              timestamp: new Date(position.timestamp).toISOString(),
              speed: speed && speed > 0 ? speed : 0,
              altitude: altitude || 0,
              accuracy: accuracy || 0,
            });
          }
        },
        (error) => {
          console.error('Location Error:', error);
          Alert.alert('Location Error', error.message);
        },
        { 
          enableHighAccuracy: true, 
          distanceFilter: 5, // Receive updates every 5 meters
          interval: 2000, 
          fastestInterval: 1000 
        }
      );
    } catch (error) {
      console.error('Error starting session:', error);
      Alert.alert('Error', 'Failed to start run session.');
    }
  };

  // Stop Tracking Logic
  const stopTracking = async () => {
    // 1. Stop location watch loop
    if (watchIdRef.current !== null) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    
    setIsTracking(false);

    // 2. End DB Session
    if (activeSessionIdRef.current) {
      try {
        await endSession(activeSessionIdRef.current);
        Alert.alert('Run Finished', 'Your run session has been successfully saved!');
      } catch (error) {
        console.error('Error ending session:', error);
      } finally {
        activeSessionIdRef.current = null;
        sessionStartTimeRef.current = null;
        telemetryPointsRef.current = [];
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        Geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Format values for display
  const displaySpeed = location?.speed ? (location.speed * 3.6).toFixed(2) : '0.00';
  const displayDistance = (metrics.totalDistance / 1000).toFixed(2); // Convert to km
  const displayPace = metrics.currentPace > 0 ? (metrics.currentPace / 60).toFixed(2) : '0.00'; // Convert to min/m
  const displayRII = metrics.riiValue.toFixed(2);
  const displayTime = Math.floor(metrics.elapsedTime);
  const displayMinutes = Math.floor(displayTime / 60);
  const displaySeconds = displayTime % 60;

  // Determine RII color based on status
  const riiColor =
    metrics.riiStatus === 'outperforming' ? '#4ADE80' :
    metrics.riiStatus === 'underperforming' ? '#F87171' :
    '#9CA3AF';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ghost Tracker</Text>
        <Text style={styles.subtitle}>
          Status: <Text style={{ color: isTracking ? '#4ADE80' : '#F87171' }}>{isTracking ? 'Tracking Active' : 'Idle'}</Text>
        </Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.metricsGrid}>
          {/* Total Distance */}
          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>Distance</Text>
            <Text style={styles.metricValue}>{displayDistance}</Text>
            <Text style={styles.metricUnit}>km</Text>
          </View>

          {/* Elapsed Time */}
          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>Time</Text>
            <Text style={styles.metricValue}>{displayMinutes}:{String(displaySeconds).padStart(2, '0')}</Text>
            <Text style={styles.metricUnit}>min</Text>
          </View>

          {/* Current Pace */}
          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>Pace</Text>
            <Text style={styles.metricValue}>{displayPace}</Text>
            <Text style={styles.metricUnit}>min/m</Text>
          </View>

          {/* RII Value */}
          <View style={[styles.metricBox, { borderColor: riiColor }]}>
            <Text style={styles.metricLabel}>RII</Text>
            <Text style={[styles.metricValue, { color: riiColor }]}>{displayRII}</Text>
            <Text style={[styles.metricUnit, { color: riiColor }]}>
              {metrics.riiStatus === 'outperforming' ? '↑' : metrics.riiStatus === 'underperforming' ? '↓' : '→'}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Current Speed:</Text>
          <Text style={styles.statValue}>{displaySpeed} <Text style={styles.unitText}>km/h</Text></Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Latitude:</Text>
          <Text style={styles.statValue}>{location?.latitude.toFixed(6) || '---'}</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Longitude:</Text>
          <Text style={styles.statValue}>{location?.longitude.toFixed(6) || '---'}</Text>
        </View>
      </View>

      <View style={styles.controlsContainer}>
        {!isTracking ? (
          <TouchableOpacity style={[styles.button, styles.startButton]} onPress={startTracking}>
            <Text style={styles.buttonText}>START RUN</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.button, styles.stopButton]} onPress={stopTracking}>
            <Text style={styles.buttonText}>STOP RUN</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#4B5563',
    marginTop: 8,
    fontWeight: '500',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  metricBox: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  metricLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  metricUnit: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  statLabel: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 18,
    color: '#111827',
    fontWeight: 'bold',
  },
  unitText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: 'normal',
  },
  controlsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  button: {
    width: '100%',
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  startButton: {
    backgroundColor: '#3B82F6',
  },
  stopButton: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
