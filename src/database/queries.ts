/**
 * Database Query Helpers
 * Reusable functions for common database operations
 */

import { db } from './SQLiteDatabase';

/**
 * User Profile Operations
 */
export const UserProfileQueries = {
  /**
   * Create a new user profile
   */
  async create(name: string, personalBestPace: number = 0): Promise<number> {
    const id = await db.insert('user_profile', {
      name,
      personal_best_pace: personalBestPace,
    });
    return id;
  },

  /**
   * Get user profile by ID
   */
  async getById(id: number): Promise<UserProfile | null> {
    return await db.queryOne<UserProfile>(
      'SELECT * FROM user_profile WHERE id = ?',
      [id]
    );
  },

  /**
   * Get all user profiles
   */
  async getAll(): Promise<UserProfile[]> {
    return await db.query<UserProfile>('SELECT * FROM user_profile ORDER BY id DESC');
  },

  /**
   * Update user profile
   */
  async update(
    id: number,
    data: Partial<UserProfile>
  ): Promise<number> {
    return await db.update('user_profile', data, 'id = ?', [id]);
  },

  /**
   * Update personal best pace
   */
  async updatePersonalBestPace(id: number, pace: number): Promise<number> {
    return await db.update(
      'user_profile',
      { personal_best_pace: pace, updated_at: new Date().toISOString() },
      'id = ?',
      [id]
    );
  },

  /**
   * Delete user profile
   */
  async delete(id: number): Promise<number> {
    return await db.delete('user_profile', 'id = ?', [id]);
  },

  /**
   * Get count of users
   */
  async count(): Promise<number> {
    const result = await db.queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM user_profile'
    );
    return result?.count ?? 0;
  },
};

/**
 * Telemetry Operations
 */
export const TelemetryQueries = {
  /**
   * Add telemetry data
   */
  async add(telemetryData: Omit<Telemetry, 'id'>): Promise<number> {
    return await db.insert('telemetry', telemetryData);
  },

  /**
   * Get telemetry by ID
   */
  async getById(id: number): Promise<Telemetry | null> {
    return await db.queryOne<Telemetry>(
      'SELECT * FROM telemetry WHERE id = ?',
      [id]
    );
  },

  /**
   * Get telemetry by run session
   */
  async getByRunSession(runSessionId: number): Promise<Telemetry[]> {
    return await db.query<Telemetry>(
      'SELECT * FROM telemetry WHERE run_session_id = ? ORDER BY timestamp ASC',
      [runSessionId]
    );
  },

  /**
   * Get recent telemetry
   */
  async getRecent(limit: number = 100): Promise<Telemetry[]> {
    return await db.query<Telemetry>(
      'SELECT * FROM telemetry ORDER BY timestamp DESC LIMIT ?',
      [limit]
    );
  },

  /**
   * Get telemetry within time range
   */
  async getByTimeRange(startTime: string, endTime: string): Promise<Telemetry[]> {
    return await db.query<Telemetry>(
      'SELECT * FROM telemetry WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp ASC',
      [startTime, endTime]
    );
  },

  /**
   * Delete telemetry by ID
   */
  async delete(id: number): Promise<number> {
    return await db.delete('telemetry', 'id = ?', [id]);
  },

  /**
   * Delete telemetry for run session
   */
  async deleteByRunSession(runSessionId: number): Promise<number> {
    return await db.delete('telemetry', 'run_session_id = ?', [runSessionId]);
  },

  /**
   * Get average speed for a run session
   */
  async getAverageSpeed(runSessionId: number): Promise<number> {
    const result = await db.queryOne<{ avg_speed: number }>(
      'SELECT AVG(speed) as avg_speed FROM telemetry WHERE run_session_id = ?',
      [runSessionId]
    );
    return result?.avg_speed ?? 0;
  },

  /**
   * Get count of telemetry records
   */
  async count(): Promise<number> {
    const result = await db.queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM telemetry'
    );
    return result?.count ?? 0;
  },
};

/**
 * Run Session Operations
 */
export const RunSessionQueries = {
  /**
   * Create a new run session
   */
  async create(runData: Omit<RunSession, 'id' | 'created_at'>): Promise<number> {
    return await db.insert('run_sessions', runData);
  },

  /**
   * Get run session by ID
   */
  async getById(id: number): Promise<RunSession | null> {
    return await db.queryOne<RunSession>(
      'SELECT * FROM run_sessions WHERE id = ?',
      [id]
    );
  },

  /**
   * Get all run sessions for a user
   */
  async getByUserId(userId: number): Promise<RunSession[]> {
    return await db.query<RunSession>(
      'SELECT * FROM run_sessions WHERE user_id = ? ORDER BY start_time DESC',
      [userId]
    );
  },

  /**
   * Get active run session
   */
  async getActiveSession(userId: number): Promise<RunSession | null> {
    return await db.queryOne<RunSession>(
      "SELECT * FROM run_sessions WHERE user_id = ? AND status = 'active' ORDER BY start_time DESC LIMIT 1",
      [userId]
    );
  },

  /**
   * Get all sessions
   */
  async getAll(): Promise<RunSession[]> {
    return await db.query<RunSession>(
      'SELECT * FROM run_sessions ORDER BY start_time DESC'
    );
  },

  /**
   * Update run session
   */
  async update(id: number, data: Partial<RunSession>): Promise<number> {
    return await db.update('run_sessions', data, 'id = ?', [id]);
  },

  /**
   * End run session
   */
  async endSession(id: number): Promise<number> {
    return await db.update(
      'run_sessions',
      {
        status: 'completed',
        end_time: new Date().toISOString(),
      },
      'id = ?',
      [id]
    );
  },

  /**
   * Delete run session
   */
  async delete(id: number): Promise<number> {
    return await db.delete('run_sessions', 'id = ?', [id]);
  },

  /**
   * Get sessions between dates
   */
  async getByDateRange(userId: number, startDate: string, endDate: string): Promise<RunSession[]> {
    return await db.query<RunSession>(
      'SELECT * FROM run_sessions WHERE user_id = ? AND start_time BETWEEN ? AND ? ORDER BY start_time DESC',
      [userId, startDate, endDate]
    );
  },

  /**
   * Get statistics for a user
   */
  async getUserStats(userId: number): Promise<RunSessionStats> {
    const result = await db.queryOne<{
      total_sessions: number;
      total_distance: number;
      total_duration: number;
      avg_pace: number;
    }>(
      `SELECT 
        COUNT(*) as total_sessions,
        COALESCE(SUM(total_distance), 0) as total_distance,
        COALESCE(SUM(duration), 0) as total_duration,
        COALESCE(AVG(average_pace), 0) as avg_pace
      FROM run_sessions 
      WHERE user_id = ? AND status = 'completed'`,
      [userId]
    );

    return {
      totalSessions: result?.total_sessions ?? 0,
      totalDistance: result?.total_distance ?? 0,
      totalDuration: result?.total_duration ?? 0,
      averagePace: result?.avg_pace ?? 0,
    };
  },

  /**
   * Get count of run sessions
   */
  async count(): Promise<number> {
    const result = await db.queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM run_sessions'
    );
    return result?.count ?? 0;
  },

  /**
   * Get completedSessions
   */
  async getCompletedSessions(userId: number): Promise<RunSession[]> {
    return await db.query<RunSession>(
      "SELECT * FROM run_sessions WHERE user_id = ? AND status = 'completed' ORDER BY start_time DESC",
      [userId]
    );
  },
};

/**
 * Type Definitions
 */
export interface UserProfile {
  id: number;
  name: string;
  personal_best_pace: number;
  created_at: string;
  updated_at: string;
}

export interface Telemetry {
  id: number;
  latitude: number;
  longitude: number;
  timestamp: string;
  speed: number;
  altitude?: number;
  accuracy?: number;
  run_session_id?: number;
}

export interface RunSession {
  id: number;
  user_id: number;
  total_distance: number;
  duration: number;
  average_pace: number;
  start_time: string;
  end_time?: string;
  status: 'active' | 'completed' | 'paused';
  created_at: string;
}

export interface RunSessionStats {
  totalSessions: number;
  totalDistance: number;
  totalDuration: number;
  averagePace: number;
}
