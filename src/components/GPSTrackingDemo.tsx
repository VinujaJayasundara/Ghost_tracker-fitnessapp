/**
 * GPS Tracking Demo Component
 * Example usage of GPS tracking with permission handling
 * Shows how to integrate GPS tracking into a React Native component
 */

import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useGPSTracking } from '../hooks/useGPSTracking';
import { TrackingStatus } from '../services/GPSTrackingService';

interface GPSTrackingDemoProps {
  runSessionId?: number;
  onTrackingStart?: () => void;
  onTrackingStop?: () => void;
}

/**
 * Demo component for GPS tracking
 *
 * Usage:
 * ```tsx
 * <GPSTrackingDemo
 *   runSessionId={123}
 *   onTrackingStart={() => console.log('Started')}
 *   onTrackingStop={() => console.log('Stopped')}
 * />
 * ```
 */
export const GPSTrackingDemo: React.FC<GPSTrackingDemoProps> = ({
  runSessionId,
  onTrackingStart,
  onTrackingStop,
}) => {
  const {
    status,
    location,
    error,
    isTracking,
    sessionDuration,
    startTracking,
    stopTracking,
    requestPermission,
    getCurrentLocation,
  } = useGPSTracking({ runSessionId });

  /**
   * Handle start tracking with error handling
   */
  const handleStartTracking = async () => {
    try {
      // Check if permission is needed
      if (status === TrackingStatus.PERMISSION_DENIED) {
        const granted = await requestPermission();
        if (!granted) {
          Alert.alert(
            'Permission Denied',
            'Location permission is required to track your workout.'
          );
          return;
        }
      }

      await startTracking();
      onTrackingStart?.();
    } catch (err) {
      console.error('Failed to start tracking:', err);
      Alert.alert('Error', 'Failed to start GPS tracking. Please try again.');
    }
  };

  /**
   * Handle stop tracking
   */
  const handleStopTracking = async () => {
    try {
      await stopTracking();
      onTrackingStop?.();
    } catch (err) {
      console.error('Failed to stop tracking:', err);
      Alert.alert('Error', 'Failed to stop GPS tracking.');
    }
  };

  /**
   * Handle get current location
   */
  const handleGetCurrentLocation = async () => {
    try {
      const currentLocation = await getCurrentLocation();
      Alert.alert(
        'Current Location',
        `Latitude: ${currentLocation.latitude.toFixed(6)}\nLongitude: ${currentLocation.longitude.toFixed(6)}\nAccuracy: ${currentLocation.accuracy.toFixed(1)}m\nSpeed: ${currentLocation.speed.toFixed(2)}m/s`
      );
    } catch (err) {
      console.error('Failed to get location:', err);
      Alert.alert('Error', 'Failed to get current location.');
    }
  };

  /**
   * Handle permission request
   */
  const handleRequestPermission = async () => {
    try {
      const granted = await requestPermission();
      if (granted) {
        Alert.alert('Success', 'Location permission granted!');
      } else {
        Alert.alert('Denied', 'Location permission was denied.');
      }
    } catch (err) {
      console.error('Permission request failed:', err);
      Alert.alert('Error', 'Failed to request permission.');
    }
  };

  /**
   * Show error alert when error occurs
   */
  useEffect(() => {
    if (error) {
      Alert.alert('GPS Error', error.message);
    }
  }, [error]);

  /**
   * Format session duration to HH:MM:SS
   */
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  /**
   * Get status color based on tracking status
   */
  const getStatusColor = (): string => {
    switch (status) {
      case TrackingStatus.TRACKING:
        return '#4CAF50'; // Green
      case TrackingStatus.STOPPED:
      case TrackingStatus.IDLE:
        return '#2196F3'; // Blue
      case TrackingStatus.PERMISSION_DENIED:
      case TrackingStatus.ERROR:
        return '#FF5252'; // Red
      case TrackingStatus.REQUESTING_PERMISSION:
        return '#FFC107'; // Amber
      default:
        return '#999999'; // Gray
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>GPS Tracking Demo</Text>
      </View>

      {/* Status Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status</Text>
        <View
          style={[
            styles.statusBox,
            { backgroundColor: getStatusColor() + '20', borderColor: getStatusColor() },
          ]}
        >
          <Text style={styles.status}>{status}</Text>
          <Text style={styles.isTracking}>{isTracking ? '● TRACKING' : '○ Not Tracking'}</Text>
        </View>
      </View>

      {/* Session Duration */}
      {isTracking && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Session Duration</Text>
          <Text style={styles.duration}>{formatDuration(sessionDuration)}</Text>
        </View>
      )}

      {/* Location Data */}
      {location && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Location</Text>
          <View style={styles.locationBox}>
            <InfoRow label="Latitude" value={location.latitude.toFixed(6)} />
            <InfoRow label="Longitude" value={location.longitude.toFixed(6)} />
            <InfoRow label="Speed" value={`${location.speed.toFixed(2)} m/s`} />
            <InfoRow label="Altitude" value={`${location.altitude.toFixed(2)} m`} />
            <InfoRow label="Accuracy" value={`${location.accuracy.toFixed(1)} m`} />
            <InfoRow label="Heading" value={`${location.heading.toFixed(1)}°`} />
            <InfoRow
              label="Timestamp"
              value={new Date(location.timestamp).toLocaleTimeString()}
            />
          </View>
        </View>
      )}

      {/* Error Display */}
      {error && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Last Error</Text>
          <View style={styles.errorBox}>
            <Text style={styles.errorCode}>{error.code}</Text>
            <Text style={styles.errorMessage}>{error.message}</Text>
          </View>
        </View>
      )}

      {/* Control Buttons */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Controls</Text>

        <TouchableOpacity
          style={[styles.button, isTracking && styles.buttonDisabled]}
          onPress={handleStartTracking}
          disabled={isTracking}
        >
          <Text style={styles.buttonText}>Start Tracking</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonDanger, !isTracking && styles.buttonDisabled]}
          onPress={handleStopTracking}
          disabled={!isTracking}
        >
          <Text style={styles.buttonText}>Stop Tracking</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={handleGetCurrentLocation}>
          <Text style={styles.buttonText}>Get Current Location</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={handleRequestPermission}
        >
          <Text style={styles.buttonText}>Request Permission</Text>
        </TouchableOpacity>
      </View>

      {/* Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Information</Text>
        <View style={styles.infoSection}>
          <Text style={styles.infoText}>
            • GPS tracking runs at 1Hz (every 1 second){'\n'}
            • Uses high accuracy mode{'\n'}
            • Data stored in SQLite database{'\n'}
            • Handles permission requests automatically{'\n'}
            • Error handling for GPS unavailability
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

/**
 * Info Row Component
 */
interface InfoRowProps {
  label: string;
  value: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  statusBox: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  status: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  isTracking: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  duration: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    textAlign: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  locationBox: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
  },
  errorBox: {
    backgroundColor: '#ffebee',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF5252',
  },
  errorCode: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF5252',
  },
  errorMessage: {
    fontSize: 12,
    color: '#c62828',
    marginTop: 4,
  },
  button: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#4CAF50',
  },
  buttonDanger: {
    backgroundColor: '#FF5252',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    padding: 12,
  },
  infoText: {
    fontSize: 12,
    color: '#1565c0',
    lineHeight: 18,
  },
});

export default GPSTrackingDemo;
