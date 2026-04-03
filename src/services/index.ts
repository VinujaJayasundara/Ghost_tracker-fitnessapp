/**
 * Service exports
 * Centralized service access point
 */

export { apiService } from './ApiService';
export { storageService } from './StorageService';
export { fitnessService } from './FitnessService';
export { telemetryService } from './TelemetryService';
export { userService } from './UserService';
export { gpsTrackingService, TrackingStatus } from './GPSTrackingService';
export type { GPSLocation, GPSTrackingError, GPSTrackingConfig } from './GPSTrackingService';
