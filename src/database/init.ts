/**
 * Database Initialization Utilities
 * Helper functions for database setup and management
 */

import { Platform } from 'react-native';
import { db } from './SQLiteDatabase';
import { UserProfileQueries, TelemetryQueries, RunSessionQueries } from './queries';

/**
 * Check if running on web
 */
const isWeb = Platform.OS === 'web';

/**
 * Initialize database and perform setup
 */
export async function initializeDatabase(): Promise<void> {
  try {
    // Skip database initialization on web
    if (isWeb) {
      console.log('Running on web - skipping SQLite initialization');
      return;
    }

    // Initialize database connection and create tables
    await db.initialize();

    // Log database info
    const info = await db.getInfo();
    console.log('Database Info:', info);

    // Seed initial data if needed
    await seedInitialData();
  } catch (error) {
    console.error('Database initialization failed:', error);
    // Don't throw on mobile to prevent crashes
    if (Platform.OS !== 'web') {
      console.warn('Database initialization failed, continuing without database');
    } else {
      throw error;
    }
  }
}

/**
 * Seed initial data
 * Creates sample user and run session data for testing
 */
export async function seedInitialData(): Promise<void> {
  if (isWeb) {
    return; // Skip on web
  }

  try {
    // Check if user already exists
    const existingUsers = await UserProfileQueries.getAll();

    if (existingUsers.length === 0) {
      console.log('Seeding initial database...');

      // Create sample user
      const userId = await UserProfileQueries.create('John Doe', 5.5);
      console.log('✓ Created sample user:', userId);

      // Create sample run session
      const now = new Date();
      const startTime = new Date(now.getTime() - 3600000).toISOString(); // 1 hour ago

      const sessionId = await RunSessionQueries.create({
        user_id: userId,
        total_distance: 5.2,
        duration: 3000, // 50 minutes
        average_pace: 5.74,
        start_time: startTime,
        status: 'completed',
      });
      console.log('✓ Created sample run session:', sessionId);

      // Add some telemetry data
      const telemetryPoints = [
        {
          latitude: 37.7749,
          longitude: -122.4194,
          timestamp: startTime,
          speed: 0,
          run_session_id: sessionId,
        },
        {
          latitude: 37.7750,
          longitude: -122.4195,
          timestamp: new Date(new Date(startTime).getTime() + 300000).toISOString(),
          speed: 5.5,
          run_session_id: sessionId,
        },
        {
          latitude: 37.7751,
          longitude: -122.4196,
          timestamp: new Date(new Date(startTime).getTime() + 600000).toISOString(),
          speed: 5.8,
          run_session_id: sessionId,
        },
      ];

      for (const point of telemetryPoints) {
        await TelemetryQueries.add(point);
      }
      console.log('✓ Added sample telemetry data');
    } else {
      console.log('Database already seeded');
    }
  } catch (error) {
    console.warn('Seeding skipped (not critical):', error);
    // Don't throw - seeding is optional
  }
}

/**
 * Reset database (clears all data)
 * Use with caution!
 */
export async function resetDatabase(): Promise<void> {
  try {
    console.warn('Resetting database...');

    await UserProfileQueries.count(); // Verify DB is ready
    await db.clearTable('telemetry');
    await db.clearTable('run_sessions');
    await db.clearTable('user_profile');

    console.log('✓ Database reset complete');
  } catch (error) {
    console.error('Database reset failed:', error);
    throw error;
  }
}

/**
 * Get database statistics
 */
export async function getDatabaseStats(): Promise<DatabaseStats> {
  try {
    const userCount = await UserProfileQueries.count();
    const sessionCount = await RunSessionQueries.count();
    const telemetryCount = await TelemetryQueries.count();

    return {
      users: userCount,
      runSessions: sessionCount,
      telemetryRecords: telemetryCount,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error getting database stats:', error);
    throw error;
  }
}

/**
 * Close database connection
 */
export async function closeDatabase(): Promise<void> {
  if (isWeb) {
    return; // Skip on web
  }

  try {
    await db.close();
    console.log('Database closed');
  } catch (error) {
    console.error('Error closing database:', error);
    throw error;
  }
}

export interface DatabaseStats {
  users: number;
  runSessions: number;
  telemetryRecords: number;
  timestamp: string;
}
