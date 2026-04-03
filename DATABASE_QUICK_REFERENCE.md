# SQLite Database - Quick Reference

## Installation

The dependency is already added to `package.json`:
```bash
npm install react-native-sqlite-storage
```

## File Structure

```
src/database/
├── SQLiteDatabase.ts    - Core database class (connection, queries)
├── schema.ts            - Table definitions
├── queries.ts           - Pre-built query functions
├── hooks.ts             - React hooks for components
├── init.ts              - Initialization & utilities
├── examples.ts          - 20+ usage examples
├── tests.ts             - Test suite
└── index.ts             - Central exports
```

## Quick Setup

The database **auto-initializes** in `App.tsx`:
```typescript
import { initializeDatabase } from '@database/index';

useEffect(() => {
  initializeDatabase(); // Creates tables on first run
}, []);
```

## Three Tables

| Table | Purpose |
|-------|---------|
| `user_profile` | User info (name, personal best pace) |
| `run_sessions` | Run data (distance, duration, pace) |
| `telemetry` | GPS points (lat, lon, speed, timestamp) |

## Query Examples

### Users
```typescript
import { UserProfileQueries } from '@database/index';

const userId = await UserProfileQueries.create('John', 5.5);
const user = await UserProfileQueries.getById(userId);
await UserProfileQueries.update(userId, { name: 'John Doe' });
const all = await UserProfileQueries.getAll();
```

### Sessions
```typescript
import { RunSessionQueries } from '@database/index';

const id = await RunSessionQueries.create({
  user_id: 1,
  total_distance: 5.0,
  duration: 2700,
  average_pace: 5.4,
  start_time: new Date().toISOString(),
  status: 'active',
});

const sessions = await RunSessionQueries.getByUserId(1);
const stats = await RunSessionQueries.getUserStats(1);
await RunSessionQueries.endSession(id);
```

### Telemetry
```typescript
import { TelemetryQueries } from '@database/index';

const id = await TelemetryQueries.add({
  latitude: 37.7749,
  longitude: -122.4194,
  timestamp: new Date().toISOString(),
  speed: 5.5,
  run_session_id: 1,
});

const points = await TelemetryQueries.getByRunSession(1);
const recent = await TelemetryQueries.getRecent(100);
const avgSpeed = await TelemetryQueries.getAverageSpeed(1);
```

## React Hooks

Use in components:

```typescript
import { useUserProfile, useRunSession, useTelemetry } from '@database/hooks';

function HomeScreen() {
  const { users, loading, createUser } = useUserProfile();
  const { sessions, getSessionStats } = useRunSession();
  const { telemetry, addTelemetry } = useTelemetry();

  // Use state and functions in JSX
}
```

## Direct Database Access

For complex queries:

```typescript
import { db } from '@database/index';

// Execute (INSERT, UPDATE, DELETE)
await db.execute('DELETE FROM telemetry WHERE id = ?', [id]);

// Query (SELECT)
const results = await db.query('SELECT * FROM telemetry LIMIT 10');
const single = await db.queryOne('SELECT * FROM user_profile WHERE id = ?', [1]);
```

## Transactions

Atomic operations:
```typescript
await db.transaction(async () => {
  const sessionId = await RunSessionQueries.create({...});
  await TelemetryQueries.add({...});
  // All-or-nothing: if any operation fails, all are rolled back
});
```

## Async/Await Pattern

All operations use async/await:
```typescript
async function loadUserData(userId: number) {
  try {
    const user = await UserProfileQueries.getById(userId);
    const stats = await RunSessionQueries.getUserStats(userId);
    return { user, stats };
  } catch (error) {
    console.error('Error loading data:', error);
  }
}
```

## Error Handling

Built-in error handling:
```typescript
try {
  await UserProfileQueries.create('John', 5.0);
} catch (error) {
  console.error('Database error:', error);
  // Errors are automatically caught and wrapped
}
```

## Database Info & Stats

```typescript
import { db, getDatabaseStats } from '@database/index';

// Get info
const info = await db.getInfo();
console.log(info.tables); // ['user_profile', 'telemetry', 'run_sessions']

// Get statistics
const stats = await getDatabaseStats();
console.log(stats.users, stats.runSessions, stats.telemetryRecords);
```

## Management Operations

```typescript
// Clear a table
await db.clearTable('telemetry');

// Drop table
await db.dropTable('telemetry');

// Close connection
await db.close();
```

## Test Suite

Run all tests:
```typescript
import { runAllTests } from '@database/tests';

await runAllTests();
```

## Full Documentation

See [DATABASE_GUIDE.md](../DATABASE_GUIDE.md) for comprehensive documentation.

## HomeScreen Integration

The HomeScreen automatically loads database data:
- Fetches users and sessions on mount
- Displays real statistics from database
- Updates dynamically on refresh
- Shows empty state when no data

## Common Issues

| Issue | Solution |
|-------|----------|
| Database not initializing | Ensure `initializeDatabase()` is called in `App.tsx` |
| Query returns empty | Verify table name, check data was inserted |
| Type errors | Import types from `@database/queries` |
| Hook not updating | Make sure hook is called in component render |

## Performance Tips

1. **Limit query results**: `await TelemetryQueries.getRecent(100)` instead of all
2. **Use transactions** for multiple related operations
3. **Index columns**: `user_id`, `timestamp` used frequently
4. **Batch operations**: Insert multiple records in transaction

## Next Steps

1. ✅ Database initialized
2. ✅ Tables created
3. ✅ Queries available
4. ✅ Hooks ready
5. **Now**: Build features using database
   - Create user profile screen
   - Start/pause/end run session UI
   - Display GPS tracking visualization
   - Show stats and analytics

## Useful Commands

```javascript
// Check database status
await db.getInfo();

// Seed test data
import { seedInitialData } from '@database/init';
await seedInitialData();

// Run tests
import { runAllTests } from '@database/tests';
await runAllTests();
```

See [examples.ts](./examples.ts) for 20+ complete code examples.
