/**
 * Database Usage Examples
 * Demonstrates how to use the SQLite database in the app
 */

import {
  db,
  UserProfileQueries,
  TelemetryQueries,
  RunSessionQueries,
  initializeDatabase,
  getDatabaseStats,
} from '@database/index';

/**
 * ============================================
 * INITIALIZATION EXAMPLES
 * ============================================
 */

/**
 * Example 1: Initialize database on app start
 */
export async function initializeDatabaseExample() {
  try {
    // This is done in App.tsx, but here's how it works
    await initializeDatabase();
    console.log('Database ready for use');
  } catch (error) {
    console.error('Initialization failed:', error);
  }
}

/**
 * ============================================
 * USER PROFILE EXAMPLES
 * ============================================
 */

/**
 * Example 2: Create a new user
 */
export async function createUserExample() {
  try {
    const userId = await UserProfileQueries.create('Jane Runner', 6.0);
    console.log('Created user with ID:', userId);
  } catch (error) {
    console.error('Error creating user:', error);
  }
}

/**
 * Example 3: Fetch all users
 */
export async function getAllUsersExample() {
  try {
    const users = await UserProfileQueries.getAll();
    console.log('All users:', users);
  } catch (error) {
    console.error('Error fetching users:', error);
  }
}

/**
 * Example 4: Get user by ID
 */
export async function getUserByIdExample(userId: number) {
  try {
    const user = await UserProfileQueries.getById(userId);
    console.log('User:', user);
  } catch (error) {
    console.error('Error fetching user:', error);
  }
}

/**
 * Example 5: Update user profile
 */
export async function updateUserExample(userId: number) {
  try {
    await UserProfileQueries.update(userId, {
      name: 'Jane Runner Updated',
      personal_best_pace: 5.2,
    });
    console.log('User updated');
  } catch (error) {
    console.error('Error updating user:', error);
  }
}

/**
 * Example 6: Update personal best pace
 */
export async function updatePersonalBestPaceExample(userId: number) {
  try {
    await UserProfileQueries.updatePersonalBestPace(userId, 5.5);
    console.log('Personal best pace updated');
  } catch (error) {
    console.error('Error updating pace:', error);
  }
}

/**
 * ============================================
 * RUN SESSION EXAMPLES
 * ============================================
 */

/**
 * Example 7: Create a new run session
 */
export async function createRunSessionExample(userId: number) {
  try {
    const sessionId = await RunSessionQueries.create({
      user_id: userId,
      total_distance: 5.0,
      duration: 2700, // 45 minutes
      average_pace: 5.4,
      start_time: new Date().toISOString(),
      status: 'active',
    });
    console.log('Created run session:', sessionId);
  } catch (error) {
    console.error('Error creating session:', error);
  }
}

/**
 * Example 8: Get active session for user
 */
export async function getActiveSessionExample(userId: number) {
  try {
    const session = await RunSessionQueries.getActiveSession(userId);
    if (session) {
      console.log('Active session:', session);
    } else {
      console.log('No active session');
    }
  } catch (error) {
    console.error('Error fetching active session:', error);
  }
}

/**
 * Example 9: Get all sessions for user
 */
export async function getUserSessionsExample(userId: number) {
  try {
    const sessions = await RunSessionQueries.getByUserId(userId);
    console.log('User sessions:', sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
  }
}

/**
 * Example 10: End a run session
 */
export async function endRunSessionExample(sessionId: number) {
  try {
    await RunSessionQueries.endSession(sessionId);
    console.log('Session ended');
  } catch (error) {
    console.error('Error ending session:', error);
  }
}

/**
 * Example 11: Get user statistics
 */
export async function getUserStatsExample(userId: number) {
  try {
    const stats = await RunSessionQueries.getUserStats(userId);
    console.log('User statistics:', {
      totalSessions: stats.totalSessions,
      totalDistance: `${stats.totalDistance} km`,
      totalDuration: `${stats.totalDuration} seconds`,
      averagePace: `${stats.averagePace} min/km`,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
  }
}

/**
 * ============================================
 * TELEMETRY EXAMPLES
 * ============================================
 */

/**
 * Example 12: Add GPS telemetry point
 */
export async function addTelemetryExample(sessionId: number) {
  try {
    const now = new Date().toISOString();
    const telemetryId = await TelemetryQueries.add({
      latitude: 37.7749,
      longitude: -122.4194,
      timestamp: now,
      speed: 5.5,
      altitude: 50.0,
      accuracy: 5.0,
      run_session_id: sessionId,
    });
    console.log('Telemetry added:', telemetryId);
  } catch (error) {
    console.error('Error adding telemetry:', error);
  }
}

/**
 * Example 13: Get telemetry for run session
 */
export async function getSessionTelemetryExample(sessionId: number) {
  try {
    const telemetry = await TelemetryQueries.getByRunSession(sessionId);
    console.log('Session telemetry:', telemetry);
  } catch (error) {
    console.error('Error fetching telemetry:', error);
  }
}

/**
 * Example 14: Get recent telemetry data
 */
export async function getRecentTelemetryExample() {
  try {
    const telemetry = await TelemetryQueries.getRecent(50);
    console.log('Recent telemetry:', telemetry);
  } catch (error) {
    console.error('Error fetching recent telemetry:', error);
  }
}

/**
 * Example 15: Get average speed for session
 */
export async function getAverageSpeedExample(sessionId: number) {
  try {
    const avgSpeed = await TelemetryQueries.getAverageSpeed(sessionId);
    console.log('Average speed:', avgSpeed, 'm/s');
  } catch (error) {
    console.error('Error calculating average speed:', error);
  }
}

/**
 * ============================================
 * TRANSACTION EXAMPLES
 * ============================================
 */

/**
 * Example 16: Create run session with telemetry in transaction
 */
export async function createSessionWithTelemetryExample(userId: number) {
  try {
    const result = await db.transaction(async () => {
      // Create session
      const sessionId = await RunSessionQueries.create({
        user_id: userId,
        total_distance: 0,
        duration: 0,
        average_pace: 0,
        start_time: new Date().toISOString(),
        status: 'active',
      });

      // Add initial telemetry point
      const now = new Date().toISOString();
      const telemetryId = await TelemetryQueries.add({
        latitude: 37.7749,
        longitude: -122.4194,
        timestamp: now,
        speed: 0,
        run_session_id: sessionId,
      });

      return { sessionId, telemetryId };
    });

    console.log('Transaction result:', result);
  } catch (error) {
    console.error('Transaction failed:', error);
  }
}

/**
 * ============================================
 * STATISTICS & INFO EXAMPLES
 * ============================================
 */

/**
 * Example 17: Get database statistics
 */
export async function getDatabaseStatsExample() {
  try {
    const stats = await getDatabaseStats();
    console.log('Database statistics:', stats);
  } catch (error) {
    console.error('Error getting stats:', error);
  }
}

/**
 * Example 18: Get database info
 */
export async function getDatabaseInfoExample() {
  try {
    const info = await db.getInfo();
    console.log('Database info:', info);
  } catch (error) {
    console.error('Error getting info:', error);
  }
}

/**
 * ============================================
 * COMPLETE WORKFLOW EXAMPLE
 * ============================================
 */

/**
 * Example 19: Complete run tracking workflow
 */
export async function completeRunWorkflowExample() {
  try {
    console.log('=== Starting Complete Run Workflow ===');

    // 1. Create user
    console.log('\n1. Creating user...');
    const userId = await UserProfileQueries.create('Marathon Runner', 0);
    console.log('✓ User created:', userId);

    // 2. Start run session
    console.log('\n2. Starting run session...');
    const sessionId = await RunSessionQueries.create({
      user_id: userId,
      total_distance: 0,
      duration: 0,
      average_pace: 0,
      start_time: new Date().toISOString(),
      status: 'active',
    });
    console.log('✓ Session started:', sessionId);

    // 3. Add telemetry points
    console.log('\n3. Adding telemetry data...');
    const locations = [
      { lat: 37.7749, lon: -122.4194, speed: 0 },
      { lat: 37.7750, lon: -122.4195, speed: 5.2 },
      { lat: 37.7751, lon: -122.4196, speed: 5.5 },
      { lat: 37.7752, lon: -122.4197, speed: 5.8 },
    ];

    for (let i = 0; i < locations.length; i++) {
      const loc = locations[i];
      const time = new Date(Date.now() + i * 300000).toISOString();
      await TelemetryQueries.add({
        latitude: loc.lat,
        longitude: loc.lon,
        timestamp: time,
        speed: loc.speed,
        run_session_id: sessionId,
      });
    }
    console.log(`✓ Added ${locations.length} telemetry points`);

    // 4. Update session with final data
    console.log('\n4. Updating session...');
    await RunSessionQueries.update(sessionId, {
      total_distance: 2.5,
      duration: 1500,
      average_pace: 5.5,
    });
    console.log('✓ Session updated');

    // 5. End session
    console.log('\n5. Ending session...');
    await RunSessionQueries.endSession(sessionId);
    console.log('✓ Session ended');

    // 6. Get user stats
    console.log('\n6. Getting user statistics...');
    const stats = await RunSessionQueries.getUserStats(userId);
    console.log('✓ User stats:', {
      sessions: stats.totalSessions,
      distance: `${stats.totalDistance} km`,
      duration: `${stats.totalDuration} seconds`,
      pace: `${stats.averagePace} min/km`,
    });

    // 7. Get database stats
    console.log('\n7. Getting database statistics...');
    const dbStats = await getDatabaseStats();
    console.log('✓ Database stats:', dbStats);

    console.log('\n=== Workflow Complete ===');
  } catch (error) {
    console.error('Workflow error:', error);
  }
}

/**
 * ============================================
 * REACT HOOK EXAMPLES
 * ============================================
 */

/**
 * Example 20: Using hooks in React components
 */
export function ComponentHookExample() {
  // Import from @database/hooks
  // import { useUserProfile, useRunSession, useTelemetry } from '@database/hooks';

  // function MyComponent() {
  //   const { users, loading, createUser } = useUserProfile();
  //   const { sessions, fetchSessionsByUserId } = useRunSession();
  //   const { telemetry, fetchTelemetryByRunSession } = useTelemetry();

  //   return (
  //     // Component JSX
  //   );
  // }

  console.log('See commented code above for hook usage example');
}
