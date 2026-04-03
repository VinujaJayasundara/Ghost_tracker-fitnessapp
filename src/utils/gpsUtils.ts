/**
 * GPS Utility Functions
 * Helper functions for GPS calculations and data processing
 */

import { GPSLocation } from '../services/GPSTrackingService';

/**
 * Calculate distance between two GPS coordinates using the Haversine formula.
 * The Haversine formula determines the great-circle distance between two points
 * on a sphere given their longitudes and latitudes.
 * 
 * Math explanation:
 * a = sin²(Δφ/2) + cos φ1 ⋅ cos φ2 ⋅ sin²(Δλ/2)
 * c = 2 ⋅ atan2( √a, √(1−a) )
 * d = R ⋅ c
 * (where φ is latitude, λ is longitude, R is earth's radius)
 * 
 * @param lat1 - First point latitude in decimal degrees
 * @param lon1 - First point longitude in decimal degrees
 * @param lat2 - Second point latitude in decimal degrees
 * @param lon2 - Second point longitude in decimal degrees
 * @returns Distance in meters
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  // Earth's mean radius in meters
  const R = 6371000; 

  // Convert decimal degrees to radians
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  
  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);
  
  // Differences in coordinates (in radians)
  const deltaPhi = toRadians(lat2 - lat1);
  const deltaLambda = toRadians(lon2 - lon1);

  // Square of half the chord length between the points
  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) *
    Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);

  // Angular distance in radians
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // Total distance in meters
  return R * c;
}

/**
 * Calculate total distance from an array of GPS telemetry points.
 * Iterates over consecutive points and aggregates the distances using the Haversine formula.
 * Base edge cases, such as empty or single-point arrays, return 0.
 * 
 * @param points - Array of GPS location points
 * @returns Total distance in meters
 */
export function calculateTotalDistance(points: GPSLocation[]): number {
  // Edge case: Cannot calculate distance without at least two points
  if (!points || points.length < 2) {
    return 0;
  }

  let totalDistance = 0;
  
  // Iterate through consecutive points
  for (let i = 0; i < points.length - 1; i++) {
    const distance = calculateDistance(
      points[i].latitude,
      points[i].longitude,
      points[i + 1].latitude,
      points[i + 1].longitude
    );
    totalDistance += distance;
  }

  return totalDistance;
}

/**
 * Calculate average speed from GPS points
 * @param points - Array of GPS location points
 * @returns Average speed in m/s
 */
export function calculateAverageSpeed(points: GPSLocation[]): number {
  if (points.length < 2) {
    return 0;
  }

  let totalSpeed = 0;
  let count = 0;

  for (const point of points) {
    if (point.speed > 0) {
      totalSpeed += point.speed;
      count++;
    }
  }

  return count > 0 ? totalSpeed / count : 0;
}

/**
 * Calculate maximum speed from GPS points
 * @param points - Array of GPS location points
 * @returns Maximum speed in m/s
 */
export function getMaxSpeed(points: GPSLocation[]): number {
  if (points.length === 0) {
    return 0;
  }

  return Math.max(...points.map((p) => p.speed));
}

/**
 * Calculate minimum speed from GPS points
 * @param points - Array of GPS location points
 * @returns Minimum speed in m/s
 */
export function getMinSpeed(points: GPSLocation[]): number {
  if (points.length === 0) {
    return 0;
  }

  const speeds = points.filter((p) => p.speed > 0).map((p) => p.speed);
  return speeds.length > 0 ? Math.min(...speeds) : 0;
}

/**
 * Convert speed from m/s to km/h
 * @param speedMs - Speed in meters per second
 * @returns Speed in kilometers per hour
 */
export function msTokMh(speedMs: number): number {
  return speedMs * 3.6;
}

/**
 * Convert speed from m/s to miles per hour
 * @param speedMs - Speed in meters per second
 * @returns Speed in miles per hour
 */
export function msTomph(speedMs: number): number {
  return speedMs * 2.237;
}

/**
 * Convert speed from m/s to minutes per kilometer (pace)
 * @param speedMs - Speed in meters per second
 * @returns Pace in minutes per kilometer
 */
export function calculatePace(speedMs: number): number {
  if (speedMs === 0) {
    return 0;
  }
  return 1 / (speedMs / 60); // 1 km / (speed in meters per minute)
}

/**
 * Format pace as MM:SS
 * @param paceMinutes - Pace in minutes per kilometer
 * @returns Formatted pace string
 */
export function formatPace(paceMinutes: number): string {
  if (!isFinite(paceMinutes) || paceMinutes <= 0) {
    return '--:--';
  }

  const minutes = Math.floor(paceMinutes);
  const seconds = Math.round((paceMinutes - minutes) * 60);

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Calculate elevation gain from GPS points
 * @param points - Array of GPS location points
 * @returns Elevation gain in meters
 */
export function calculateElevationGain(points: GPSLocation[]): number {
  if (points.length < 2) {
    return 0;
  }

  let totalGain = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const altitudeDiff = points[i + 1].altitude - points[i].altitude;
    if (altitudeDiff > 0) {
      totalGain += altitudeDiff;
    }
  }

  return totalGain;
}

/**
 * Calculate elevation loss from GPS points
 * @param points - Array of GPS location points
 * @returns Elevation loss in meters
 */
export function calculateElevationLoss(points: GPSLocation[]): number {
  if (points.length < 2) {
    return 0;
  }

  let totalLoss = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const altitudeDiff = points[i + 1].altitude - points[i].altitude;
    if (altitudeDiff < 0) {
      totalLoss += Math.abs(altitudeDiff);
    }
  }

  return totalLoss;
}

/**
 * Calculate duration between first and last points
 * @param points - Array of GPS location points
 * @returns Duration in seconds
 */
export function calculateDuration(points: GPSLocation[]): number {
  if (points.length < 2) {
    return 0;
  }

  const startTime = points[0].timestamp;
  const endTime = points[points.length - 1].timestamp;

  return Math.round((endTime - startTime) / 1000); // Convert to seconds
}

/**
 * Get bounding box of GPS points
 * @param points - Array of GPS location points
 * @returns Object with min/max latitude and longitude
 */
export function getBoundingBox(
  points: GPSLocation[]
): {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
} | null {
  if (points.length === 0) {
    return null;
  }

  let minLat = points[0].latitude;
  let maxLat = points[0].latitude;
  let minLon = points[0].longitude;
  let maxLon = points[0].longitude;

  for (const point of points) {
    minLat = Math.min(minLat, point.latitude);
    maxLat = Math.max(maxLat, point.latitude);
    minLon = Math.min(minLon, point.longitude);
    maxLon = Math.max(maxLon, point.longitude);
  }

  return { minLat, maxLat, minLon, maxLon };
}

/**
 * Calculate center point of GPS coordinates
 * @param points - Array of GPS location points
 * @returns Center latitude and longitude
 */
export function getCenterPoint(
  points: GPSLocation[]
): { latitude: number; longitude: number } | null {
  if (points.length === 0) {
    return null;
  }

  let totalLat = 0;
  let totalLon = 0;

  for (const point of points) {
    totalLat += point.latitude;
    totalLon += point.longitude;
  }

  return {
    latitude: totalLat / points.length,
    longitude: totalLon / points.length,
  };
}

/**
 * Filter GPS points by accuracy
 * @param points - Array of GPS location points
 * @param maxAccuracy - Maximum acceptable accuracy in meters
 * @returns Filtered array of GPS points
 */
export function filterByAccuracy(points: GPSLocation[], maxAccuracy: number): GPSLocation[] {
  return points.filter((point) => point.accuracy <= maxAccuracy);
}

/**
 * Smooth GPS path using moving average
 * @param points - Array of GPS location points
 * @param windowSize - Number of points in moving window
 * @returns Smoothed array of GPS points
 */
export function smoothPath(points: GPSLocation[], windowSize: number = 3): GPSLocation[] {
  if (points.length < windowSize) {
    return points;
  }

  const smoothed: GPSLocation[] = [];
  const halfWindow = Math.floor(windowSize / 2);

  for (let i = 0; i < points.length; i++) {
    const start = Math.max(0, i - halfWindow);
    const end = Math.min(points.length, i + halfWindow + 1);
    const window = points.slice(start, end);

    const avgLat = window.reduce((sum, p) => sum + p.latitude, 0) / window.length;
    const avgLon = window.reduce((sum, p) => sum + p.longitude, 0) / window.length;

    smoothed.push({
      ...points[i],
      latitude: avgLat,
      longitude: avgLon,
    });
  }

  return smoothed;
}

/**
 * Get average pace from GPS points
 * @param points - Array of GPS location points
 * @returns Average pace in minutes per kilometer
 */
export function getAveragePace(points: GPSLocation[]): number {
  const avgSpeed = calculateAverageSpeed(points);
  return calculatePace(avgSpeed);
}

/**
 * Format time duration as HH:MM:SS
 * @param seconds - Duration in seconds
 * @returns Formatted time string
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Workout summary from GPS points
 */
export interface WorkoutSummary {
  distance: number; // km
  duration: number; // seconds
  averageSpeed: number; // m/s
  maxSpeed: number; // m/s
  caloriesBurned: number; // estimated
  elevationGain: number; // meters
  elevationLoss: number; // meters
  averagePace: number; // minutes per km
}

/**
 * Calculate complete workout summary
 * @param points - Array of GPS location points
 * @param userWeight - User weight in kg (for calorie calculation)
 * @returns Complete workout summary
 */
export function calculateWorkoutSummary(
  points: GPSLocation[],
  userWeight: number = 70
): WorkoutSummary {
  const distance = calculateTotalDistance(points);
  const duration = calculateDuration(points);
  const averageSpeed = calculateAverageSpeed(points);
  const maxSpeed = getMaxSpeed(points);
  const elevationGain = calculateElevationGain(points);
  const elevationLoss = calculateElevationLoss(points);
  const averagePace = getAveragePace(points);

  // Rough calorie estimation: 1 calorie per minute per kg body weight * intensity factor
  const intensityFactor = Math.min(averageSpeed / 3, 1.5); // Speed influences intensity
  const caloriesBurned = (duration / 60) * userWeight * intensityFactor;

  return {
    distance,
    duration,
    averageSpeed,
    maxSpeed,
    caloriesBurned: Math.round(caloriesBurned),
    elevationGain,
    elevationLoss,
    averagePace,
  };
}

export default {
  calculateDistance,
  calculateTotalDistance,
  calculateAverageSpeed,
  getMaxSpeed,
  getMinSpeed,
  msTokMh,
  msTomph,
  calculatePace,
  formatPace,
  calculateElevationGain,
  calculateElevationLoss,
  calculateDuration,
  getBoundingBox,
  getCenterPoint,
  filterByAccuracy,
  smoothPath,
  getAveragePace,
  formatDuration,
  calculateWorkoutSummary,
};
