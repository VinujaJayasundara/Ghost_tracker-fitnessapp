# SQLite Database Integration Guide

## Overview

The Ghost Tracker app uses **SQLite** with `react-native-sqlite-storage` for persistent local data storage. The database module provides:

- ✅ Singleton database instance with lazy initialization
- ✅ Type-safe query builders
- ✅ Automatic table creation
- ✅ Transaction support
- ✅ React hooks for component integration
- ✅ Comprehensive error handling
- ✅ Async/await pattern throughout

## Architecture

```
src/database/
├── SQLiteDatabase.ts    # Core database class
├── schema.ts            # Table definitions
├── queries.ts           # Query builders (UserProfile, Telemetry, RunSession)
├── hooks.ts             # React hooks for components
├── init.ts              # Initialization utilities
├── examples.ts          # Usage examples
└── index.ts             # Centralized exports
```

## Database Tables

### 1. user_profile

Stores user information and personal records.

```typescript
interface UserProfile {
  id: number;                    // PRIMARY KEY AUTO INCREMENT
  name: string;                  // User's name
  personal_best_pace: number;    // Best pace achieved (min/km)
  created_at: string;            // Timestamp
  updated_at: string;            // Timestamp
}
```

**SQL:**
```sql
CREATE TABLE user_profile (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  personal_best_pace REAL DEFAULT 0.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. telemetry

Stores GPS and sensor data from runs.

```typescript
interface Telemetry {
  id: number;                    // PRIMARY KEY AUTO INCREMENT
  latitude: number;              // GPS latitude
  longitude: number;             // GPS longitude
  timestamp: string;             // Data point timestamp
  speed: number;                 // Speed (m/s)
  altitude?: number;             // Altitude (meters)
  accuracy?: number;             // GPS accuracy
  run_session_id?: number;       // Foreign key to run_sessions
}
```

**SQL:**
```sql
CREATE TABLE telemetry (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  timestamp TIMESTAMP NOT NULL,
  speed REAL DEFAULT 0.0,
  altitude REAL DEFAULT 0.0,
  accuracy REAL DEFAULT 0.0,
  run_session_id INTEGER REFERENCES run_sessions(id)
);
```

### 3. run_sessions

Stores running session data.

```typescript
interface RunSession {
  id: number;                    // PRIMARY KEY AUTO INCREMENT
  user_id: number;               // Foreign key to user_profile
  total_distance: number;        // Distance in km
  duration: number;              // Duration in seconds
  average_pace: number;          // Average pace (min/km)
  start_time: string;            // Session start
  end_time?: string;             // Session end
  status: 'active'|'completed'|'paused'; // Run status
  created_at: string;            // Timestamp
}
```

**SQL:**
```sql
CREATE TABLE run_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES user_profile(id),
  total_distance REAL DEFAULT 0.0,
  duration INTEGER DEFAULT 0,
  average_pace REAL DEFAULT 0.0,
  start_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  end_time TIMESTAMP,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Getting Started

### 1. Initialization

The database is automatically initialized in `App.tsx`:

```typescript
import { initializeDatabase } from '@database/index';

useEffect(() => {
  initializeDatabase();
}, []);
```

### 2. Direct Database Access

Access the singleton instance:

```typescript
import { db } from '@database/index';

// Execute SQL
await db.execute('SELECT * FROM users', []);

// Query with results
const users = await db.query('SELECT * FROM user_profile');

// Query single row
const user = await db.queryOne('SELECT * FROM user_profile WHERE id = ?', [1]);
```

### 3. Using Query Builders

Use pre-built query functions:

```typescript
import { UserProfileQueries, RunSessionQueries, TelemetryQueries } from '@database/index';

// Create user
const userId = await UserProfileQueries.create('John Runner', 5.5);

// Get all users
const users = await UserProfileQueries.getAll();

// Create run session
const sessionId = await RunSessionQueries.create({
  user_id: userId,
  total_distance: 5.0,
  duration: 2400,
  average_pace: 5.2,
  start_time: new Date().toISOString(),
  status: 'active',
});

// Add telemetry data
await TelemetryQueries.add({
  latitude: 37.7749,
  longitude: -122.4194,
  timestamp: new Date().toISOString(),
  speed: 5.5,
  run_session_id: sessionId,
});
```

### 4. Using React Hooks

In components, use provided hooks for easy state management:

```typescript
import { useUserProfile, useRunSession, useTelemetry } from '@database/hooks';

function MyComponent() {
  const { users, loading, createUser } = useUserProfile();
  const { sessions, createSession, getSessionStats } = useRunSession();
  const { telemetry, addTelemetry } = useTelemetry();

  const handleCreateUser = async () => {
    const userId = await createUser('John Runner');
    console.log('Created user:', userId);
  };

  return (
    // Component JSX
  );
}
```

## Common Operations

### User Management

```typescript
// Create user
const userId = await UserProfileQueries.create('Jane Doe', 5.0);

// Get user
const user = await UserProfileQueries.getById(userId);

// Update user
await UserProfileQueries.update(userId, {
  name: 'Jane Smith',
  personal_best_pace: 4.8,
});

// Update pace
await UserProfileQueries.updatePersonalBestPace(userId, 4.8);

// Delete user
await UserProfileQueries.delete(userId);

// Get all users
const allUsers = await UserProfileQueries.getAll();

// Count users
const userCount = await UserProfileQueries.count();
```

### Run Session Management

```typescript
// Create session
const sessionId = await RunSessionQueries.create({
  user_id: userId,
  total_distance: 0,
  duration: 0,
  average_pace: 0,
  start_time: new Date().toISOString(),
  status: 'active',
});

// Get user's sessions
const sessions = await RunSessionQueries.getByUserId(userId);

// Get active session
const activeSession = await RunSessionQueries.getActiveSession(userId);

// End session
await RunSessionQueries.endSession(sessionId);

// Get user statistics
const stats = await RunSessionQueries.getUserStats(userId);
console.log(`Total: ${stats.totalDistance}km in ${stats.totalSessions} sessions`);

// Get completed sessions
const completed = await RunSessionQueries.getCompletedSessions(userId);

// Get sessions by date range
const sessions = await RunSessionQueries.getByDateRange(
  userId,
  '2024-01-01',
  '2024-12-31'
);
```

### Telemetry Management

```typescript
// Add GPS point
const telemetryId = await TelemetryQueries.add({
  latitude: 37.7749,
  longitude: -122.4194,
  timestamp: new Date().toISOString(),
  speed: 5.5,
  altitude: 50.0,
  accuracy: 5.0,
  run_session_id: sessionId,
});

// Get session telemetry
const points = await TelemetryQueries.getByRunSession(sessionId);

// Get recent telemetry
const recent = await TelemetryQueries.getRecent(100);

// Get data within time range
const data = await TelemetryQueries.getByTimeRange(
  '2024-04-01T00:00:00',
  '2024-04-02T00:00:00'
);

// Get average speed
const avgSpeed = await TelemetryQueries.getAverageSpeed(sessionId);
```

## Transactions

Execute multiple operations atomically:

```typescript
try {
  await db.transaction(async () => {
    // This code runs in a transaction
    const sessionId = await RunSessionQueries.create({...});
    await TelemetryQueries.add({...});
    // If any operation fails, all changes are rolled back
  });
} catch (error) {
  console.error('Transaction failed:', error);
}
```

## Error Handling

All operations include comprehensive error handling:

```typescript
try {
  const user = await UserProfileQueries.getById(1);
} catch (error) {
  if (error instanceof Error) {
    console.error('Database error:', error.message);
  }
}

// With hooks
const { error } = useUserProfile();
if (error) {
  showErrorMessage(error.message);
}
```

## Database Management

### Get Database Info

```typescript
import { db } from '@database/index';

const info = await db.getInfo();
console.log('Tables:', info.tables);
console.log('Initialized:', info.isInitialized);
```

### Get Statistics

```typescript
import { getDatabaseStats } from '@database/index';

const stats = await getDatabaseStats();
console.log('Users:', stats.users);
console.log('Sessions:', stats.runSessions);
console.log('Telemetry records:', stats.telemetryRecords);
```

### Clear Table Data

```typescript
await db.clearTable('telemetry');
await db.clearTable('run_sessions');
await db.clearTable('user_profile');
```

### Reset Database

```typescript
import { resetDatabase } from '@database/index';

// Use with caution!
await resetDatabase();
```

## Performance Tips

1. **Use transactions for multiple operations**
   ```typescript
   await db.transaction(async () => {
     // Multiple operations
   });
   ```

2. **Index frequently queried columns**
   - Consider adding indexes to `user_id`, `timestamp` if not done already

3. **Use LIMIT for large result sets**
   ```typescript
   const recentRuns = await RunSessionQueries.getRecent(50); // Limit to 50
   ```

4. **Clean up old telemetry**
   ```typescript
   // Remove telemetry older than 30 days
   await db.query('DELETE FROM telemetry WHERE datetime(timestamp) < datetime("now", "-30 days")');
   ```

## TypeScript Types

All database operations are fully typed:

```typescript
import type {
  UserProfile,
  Telemetry,
  RunSession,
  RunSessionStats,
} from '@database/index';

const user: UserProfile = await UserProfileQueries.getById(1);
const sessions: RunSession[] = await RunSessionQueries.getByUserId(user.id);
const stats: RunSessionStats = await RunSessionQueries.getUserStats(user.id);
```

## Testing

Create test fixtures:

```typescript
async function setupTestDatabase() {
  await initializeDatabase();
  
  const userId = await UserProfileQueries.create('Test User');
  const sessionId = await RunSessionQueries.create({
    user_id: userId,
    // ...
  });
  
  return { userId, sessionId };
}
```

## Troubleshooting

### Database not initializing
- Ensure `android.permission.WRITE_EXTERNAL_STORAGE` is granted (Android)
- Check that `initializeDatabase()` is called in `App.tsx`

### Query errors
- Verify table names and column names match schema
- Check parameter array length matches `?` placeholders
- Use `db.getInfo()` to verify tables exist

### Transaction failures
- All operations in transaction should use `async/await`
- Catch errors at transaction boundary

## Further Reading

- [react-native-sqlite-storage Documentation](https://github.com/andpor/react-native-sqlite-storage)
- [SQLite Query Documentation](https://www.sqlite.org/lang.html)
- See [examples.ts](examples.ts) for 20+ code examples
