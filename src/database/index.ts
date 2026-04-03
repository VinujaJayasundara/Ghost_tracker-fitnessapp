/**
 * Database Module Exports
 * Centralized access point for all database functionality
 */

// Core database
export { SQLiteDatabase, db } from './SQLiteDatabase';
export type { DBSchema, ColumnDefinition } from './schema';

// Schemas
export { USER_PROFILE_SCHEMA, TELEMETRY_SCHEMA, RUN_SESSIONS_SCHEMA, ALL_SCHEMAS } from './schema';

// Queries and types
export { UserProfileQueries, TelemetryQueries, RunSessionQueries } from './queries';
export type { UserProfile, Telemetry, RunSession, RunSessionStats } from './queries';

// Hooks for React components
export { useUserProfile, useRunSession, useTelemetry } from './hooks';

// Initialization
export { initializeDatabase, seedInitialData, resetDatabase, getDatabaseStats, closeDatabase } from './init';
export type { DatabaseStats } from './init';
