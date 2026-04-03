/**
 * Telemetry Service
 * Manages GPS tracking data (latitude, longitude, speed, timestamp)
 * Uses SQLite for persistent local storage
 */

import { SQLiteDatabase } from '../database/SQLiteDatabase';

export interface TelemetryPoint {
  id?: number;
  latitude: number;
  longitude: number;
  speed: number;
  timestamp: string;
  altitude?: number;
  accuracy?: number;
  run_session_id?: number;
}

class TelemetryService {
  private db: SQLiteDatabase;

  constructor() {
    this.db = SQLiteDatabase.getInstance();
  }

  /**
   * Insert a single telemetry point into the database
   * @param latitude - GPS latitude coordinate
   * @param longitude - GPS longitude coordinate
   * @param speed - Current speed in m/s
   * @param timestamp - ISO 8601 timestamp string
   * @param altitude - Optional altitude in meters
   * @param accuracy - Optional GPS accuracy in meters
   * @param runSessionId - Optional run session ID for tracking
   * @returns Promise resolving to the inserted record ID
   * @throws Error if database operation fails
   */
  async insertTelemetryPoint(
    latitude: number,
    longitude: number,
    speed: number,
    timestamp: string,
    altitude?: number,
    accuracy?: number,
    runSessionId?: number
  ): Promise<number> {
    try {
      if (!latitude || !longitude) {
        throw new Error('Latitude and longitude are required');
      }

      if (typeof speed !== 'number' || speed < 0) {
        throw new Error('Speed must be a non-negative number');
      }

      if (!timestamp) {
        throw new Error('Timestamp is required');
      }

      const telemetryData = {
        latitude,
        longitude,
        speed,
        timestamp,
        altitude: altitude ?? 0,
        accuracy: accuracy ?? 0,
        run_session_id: runSessionId || null,
      };

      const id = await this.db.insert('telemetry', telemetryData);
      console.log(`✓ Telemetry point inserted with ID: ${id}`);
      return id;
    } catch (error) {
      console.error('Error inserting telemetry point:', error);
      throw new Error(
        `Failed to insert telemetry point: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get all telemetry points from the database
   * @returns Promise resolving to array of telemetry points
   * @throws Error if database query fails
   */
  async getAllTelemetry(): Promise<TelemetryPoint[]> {
    try {
      const telemetryPoints = await this.db.query<TelemetryPoint>(
        'SELECT * FROM telemetry ORDER BY timestamp DESC'
      );
      console.log(`✓ Retrieved ${telemetryPoints.length} telemetry points`);
      return telemetryPoints;
    } catch (error) {
      console.error('Error retrieving telemetry points:', error);
      throw new Error(
        `Failed to retrieve telemetry points: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get telemetry points for a specific run session
   * @param runSessionId - The run session ID
   * @returns Promise resolving to array of telemetry points for that session
   * @throws Error if database query fails
   */
  async getTelemetryBySession(runSessionId: number): Promise<TelemetryPoint[]> {
    try {
      if (!runSessionId || runSessionId <= 0) {
        throw new Error('Valid run session ID is required');
      }

      const telemetryPoints = await this.db.query<TelemetryPoint>(
        'SELECT * FROM telemetry WHERE run_session_id = ? ORDER BY timestamp ASC',
        [runSessionId]
      );
      console.log(
        `✓ Retrieved ${telemetryPoints.length} telemetry points for session ${runSessionId}`
      );
      return telemetryPoints;
    } catch (error) {
      console.error(`Error retrieving telemetry for session ${runSessionId}:`, error);
      throw new Error(
        `Failed to retrieve telemetry for session: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get telemetry points within a time range
   * @param startTime - ISO 8601 start time
   * @param endTime - ISO 8601 end time
   * @returns Promise resolving to array of telemetry points in range
   * @throws Error if database query fails
   */
  async getTelemetryByTimeRange(startTime: string, endTime: string): Promise<TelemetryPoint[]> {
    try {
      if (!startTime || !endTime) {
        throw new Error('Start time and end time are required');
      }

      const telemetryPoints = await this.db.query<TelemetryPoint>(
        'SELECT * FROM telemetry WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp ASC',
        [startTime, endTime]
      );
      console.log(`✓ Retrieved ${telemetryPoints.length} telemetry points in time range`);
      return telemetryPoints;
    } catch (error) {
      console.error('Error retrieving telemetry by time range:', error);
      throw new Error(
        `Failed to retrieve telemetry by time range: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get a single telemetry point by ID
   * @param id - Telemetry point ID
   * @returns Promise resolving to telemetry point or null if not found
   * @throws Error if database query fails
   */
  async getTelemetryById(id: number): Promise<TelemetryPoint | null> {
    try {
      if (!id || id <= 0) {
        throw new Error('Valid telemetry ID is required');
      }

      const telemetryPoint = await this.db.queryOne<TelemetryPoint>(
        'SELECT * FROM telemetry WHERE id = ?',
        [id]
      );
      return telemetryPoint || null;
    } catch (error) {
      console.error(`Error retrieving telemetry point ${id}:`, error);
      throw new Error(
        `Failed to retrieve telemetry point: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Delete telemetry point by ID
   * @param id - Telemetry point ID
   * @returns Promise resolving to number of rows affected
   * @throws Error if database operation fails
   */
  async deleteTelemetryPoint(id: number): Promise<number> {
    try {
      if (!id || id <= 0) {
        throw new Error('Valid telemetry ID is required');
      }

      const rowsAffected = await this.db.delete('telemetry', 'id = ?', [id]);
      console.log(`✓ Deleted telemetry point with ID: ${id}`);
      return rowsAffected;
    } catch (error) {
      console.error(`Error deleting telemetry point ${id}:`, error);
      throw new Error(
        `Failed to delete telemetry point: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Clear all telemetry data
   * @returns Promise resolving to number of rows affected
   * @throws Error if database operation fails
   */
  async clearAllTelemetry(): Promise<number> {
    try {
      const rowsAffected = await this.db.delete('telemetry', '1=1', []);
      console.log(`✓ Cleared ${rowsAffected} telemetry points`);
      return rowsAffected;
    } catch (error) {
      console.error('Error clearing telemetry data:', error);
      throw new Error(
        `Failed to clear telemetry data: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get count of telemetry points
   * @returns Promise resolving to count of telemetry points
   * @throws Error if database query fails
   */
  async getTelemetryCount(): Promise<number> {
    try {
      const result = await this.db.queryOne<{ count: number }>(
        'SELECT COUNT(*) as count FROM telemetry'
      );
      const count = result?.count ?? 0;
      console.log(`✓ Total telemetry points: ${count}`);
      return count;
    } catch (error) {
      console.error('Error getting telemetry count:', error);
      throw new Error(
        `Failed to get telemetry count: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}

// Export singleton instance
export const telemetryService = new TelemetryService();

export default TelemetryService;
