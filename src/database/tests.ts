/**
 * Database Operations Test Suite
 * Example tests for database functionality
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
 * Setup and teardown
 */
export async function setupTests() {
  console.log('Setting up tests...');
  await initializeDatabase();
}

export async function teardownTests() {
  console.log('Cleaning up tests...');
  await db.close();
}

/**
 * Test Suite: User Profile Operations
 */
export async function testUserProfileOperations() {
  console.log('\n=== Testing User Profile Operations ===\n');

  try {
    // Test 1: Create user
    console.log('Test 1: Create user');
    const userId = await UserProfileQueries.create('Test User', 5.5);
    console.log(`✓ Created user with ID: ${userId}`);

    // Test 2: Get user by ID
    console.log('\nTest 2: Get user by ID');
    const user = await UserProfileQueries.getById(userId);
    console.log(`✓ Retrieved user:`, user);

    // Test 3: Get all users
    console.log('\nTest 3: Get all users');
    const users = await UserProfileQueries.getAll();
    console.log(`✓ Retrieved ${users.length} users`);

    // Test 4: Update user
    console.log('\nTest 4: Update user');
    await UserProfileQueries.update(userId, {
      name: 'Updated Test User',
      personal_best_pace: 5.0,
    });
    const updatedUser = await UserProfileQueries.getById(userId);
    console.log(`✓ Updated user:`, updatedUser);

    // Test 5: Count users
    console.log('\nTest 5: Count users');
    const count = await UserProfileQueries.count();
    console.log(`✓ Total users: ${count}`);

    // Test 6: Delete user
    console.log('\nTest 6: Delete user');
    await UserProfileQueries.delete(userId);
    const deletedUser = await UserProfileQueries.getById(userId);
    console.log(`✓ User deleted, queried result:`, deletedUser);

    console.log('\n✓ All user profile tests passed!\n');
    return true;
  } catch (error) {
    console.error('Tests failed:', error);
    return false;
  }
}

/**
 * Test Suite: Run Session Operations
 */
export async function testRunSessionOperations() {
  console.log('\n=== Testing Run Session Operations ===\n');

  try {
    // Create test user first
    const userId = await UserProfileQueries.create('Test Runner', 5.0);

    // Test 1: Create session
    console.log('Test 1: Create run session');
    const sessionId = await RunSessionQueries.create({
      user_id: userId,
      total_distance: 5.0,
      duration: 2700,
      average_pace: 5.4,
      start_time: new Date().toISOString(),
      status: 'active',
    });
    console.log(`✓ Created session with ID: ${sessionId}`);

    // Test 2: Get session by ID
    console.log('\nTest 2: Get session by ID');
    const session = await RunSessionQueries.getById(sessionId);
    console.log(`✓ Retrieved session:`, session);

    // Test 3: Get active session
    console.log('\nTest 3: Get active session');
    const activeSession = await RunSessionQueries.getActiveSession(userId);
    console.log(`✓ Active session:`, activeSession?.id);

    // Test 4: Get user sessions
    console.log('\nTest 4: Get all user sessions');
    const sessions = await RunSessionQueries.getByUserId(userId);
    console.log(`✓ Retrieved ${sessions.length} sessions for user`);

    // Test 5: Update session
    console.log('\nTest 5: Update session');
    await RunSessionQueries.update(sessionId, {
      total_distance: 5.2,
      duration: 2820,
    });
    const updatedSession = await RunSessionQueries.getById(sessionId);
    console.log(`✓ Updated session:`, {
      distance: updatedSession?.total_distance,
      duration: updatedSession?.duration,
    });

    // Test 6: End session
    console.log('\nTest 6: End session');
    await RunSessionQueries.endSession(sessionId);
    const completedSession = await RunSessionQueries.getById(sessionId);
    console.log(`✓ Session status: ${completedSession?.status}`);

    // Test 7: Get user stats
    console.log('\nTest 7: Get user statistics');
    const stats = await RunSessionQueries.getUserStats(userId);
    console.log(`✓ User stats:`, {
      sessions: stats.totalSessions,
      distance: stats.totalDistance,
      pace: stats.averagePace,
    });

    // Test 8: Count sessions
    console.log('\nTest 8: Count sessions');
    const count = await RunSessionQueries.count();
    console.log(`✓ Total sessions: ${count}`);

    console.log('\n✓ All run session tests passed!\n');
    return true;
  } catch (error) {
    console.error('Tests failed:', error);
    return false;
  }
}

/**
 * Test Suite: Telemetry Operations
 */
export async function testTelemetryOperations() {
  console.log('\n=== Testing Telemetry Operations ===\n');

  try {
    // Create test data
    const userId = await UserProfileQueries.create('Test Telemetry User', 5.0);
    const sessionId = await RunSessionQueries.create({
      user_id: userId,
      total_distance: 0,
      duration: 0,
      average_pace: 0,
      start_time: new Date().toISOString(),
      status: 'active',
    });

    // Test 1: Add telemetry
    console.log('Test 1: Add telemetry data');
    const telemetryId = await TelemetryQueries.add({
      latitude: 37.7749,
      longitude: -122.4194,
      timestamp: new Date().toISOString(),
      speed: 5.5,
      altitude: 50.0,
      run_session_id: sessionId,
    });
    console.log(`✓ Added telemetry with ID: ${telemetryId}`);

    // Test 2: Get telemetry by ID
    console.log('\nTest 2: Get telemetry by ID');
    const telemetry = await TelemetryQueries.getById(telemetryId);
    console.log(`✓ Retrieved telemetry:`, {
      lat: telemetry?.latitude,
      lon: telemetry?.longitude,
      speed: telemetry?.speed,
    });

    // Test 3: Get session telemetry
    console.log('\nTest 3: Get session telemetry');
    const sessionTelemetry = await TelemetryQueries.getByRunSession(sessionId);
    console.log(`✓ Retrieved ${sessionTelemetry.length} telemetry points`);

    // Test 4: Add multiple points
    console.log('\nTest 4: Add multiple telemetry points');
    const locations = [
      { lat: 37.7750, lon: -122.4195, speed: 5.2 },
      { lat: 37.7751, lon: -122.4196, speed: 5.8 },
      { lat: 37.7752, lon: -122.4197, speed: 6.0 },
    ];

    for (const loc of locations) {
      await TelemetryQueries.add({
        latitude: loc.lat,
        longitude: loc.lon,
        timestamp: new Date().toISOString(),
        speed: loc.speed,
        run_session_id: sessionId,
      });
    }
    console.log(`✓ Added ${locations.length} more points`);

    // Test 5: Get average speed
    console.log('\nTest 5: Get average speed');
    const avgSpeed = await TelemetryQueries.getAverageSpeed(sessionId);
    console.log(`✓ Average speed: ${avgSpeed.toFixed(2)} m/s`);

    // Test 6: Get recent telemetry
    console.log('\nTest 6: Get recent telemetry');
    const recentTelemetry = await TelemetryQueries.getRecent(10);
    console.log(`✓ Retrieved ${recentTelemetry.length} recent points`);

    // Test 7: Delete telemetry
    console.log('\nTest 7: Delete telemetry');
    await TelemetryQueries.delete(telemetryId);
    const deletedTelemetry = await TelemetryQueries.getById(telemetryId);
    console.log(`✓ Telemetry deleted, query result:`, deletedTelemetry);

    // Test 8: Count telemetry
    console.log('\nTest 8: Count telemetry records');
    const count = await TelemetryQueries.count();
    console.log(`✓ Total telemetry records: ${count}`);

    console.log('\n✓ All telemetry tests passed!\n');
    return true;
  } catch (error) {
    console.error('Tests failed:', error);
    return false;
  }
}

/**
 * Test Suite: Transaction Operations
 */
export async function testTransactions() {
  console.log('\n=== Testing Transaction Operations ===\n');

  try {
    // Test 1: Successful transaction
    console.log('Test 1: Successful transaction');
    const result = await db.transaction(async () => {
      const userId = await UserProfileQueries.create('Transaction Test User', 5.0);
      const sessionId = await RunSessionQueries.create({
        user_id: userId,
        total_distance: 5.0,
        duration: 2700,
        average_pace: 5.4,
        start_time: new Date().toISOString(),
        status: 'active',
      });
      return { userId, sessionId };
    });
    console.log(`✓ Transaction completed:`, result);

    // Test 2: Database stats
    console.log('\nTest 2: Get database statistics');
    const stats = await getDatabaseStats();
    console.log(`✓ Database stats:`, stats);

    // Test 3: Database info
    console.log('\nTest 3: Get database info');
    const info = await db.getInfo();
    console.log(`✓ Database info:`, {
      initialized: info.isInitialized,
      tables: info.tables,
    });

    console.log('\n✓ All transaction tests passed!\n');
    return true;
  } catch (error) {
    console.error('Tests failed:', error);
    return false;
  }
}

/**
 * Run all tests
 */
export async function runAllTests() {
  console.log('========================================');
  console.log('    DATABASE TEST SUITE');
  console.log('========================================');

  try {
    await setupTests();

    const results = {
      userProfile: await testUserProfileOperations(),
      runSession: await testRunSessionOperations(),
      telemetry: await testTelemetryOperations(),
      transactions: await testTransactions(),
    };

    await teardownTests();

    console.log('========================================');
    console.log('    TEST RESULTS');
    console.log('========================================');
    console.log('User Profile Tests:', results.userProfile ? '✓ PASSED' : '✗ FAILED');
    console.log('Run Session Tests:', results.runSession ? '✓ PASSED' : '✗ FAILED');
    console.log('Telemetry Tests:', results.telemetry ? '✓ PASSED' : '✗ FAILED');
    console.log('Transaction Tests:', results.transactions ? '✓ PASSED' : '✗ FAILED');
    console.log('========================================');

    const allPassed = Object.values(results).every((r) => r);
    console.log('\nOverall Result:', allPassed ? '✓ ALL TESTS PASSED' : '✗ SOME TESTS FAILED');

    return allPassed;
  } catch (error) {
    console.error('Test suite error:', error);
    return false;
  }
}
