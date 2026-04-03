/**
 * Database Schema Definitions
 * Defines table structures for SQLite
 */

export interface DBSchema {
  name: string;
  columns: ColumnDefinition[];
}

export interface ColumnDefinition {
  name: string;
  type: string;
  constraints?: string;
}

/**
 * User Profile Table Schema
 */
export const USER_PROFILE_SCHEMA: DBSchema = {
  name: 'user_profile',
  columns: [
    {
      name: 'id',
      type: 'INTEGER',
      constraints: 'PRIMARY KEY AUTOINCREMENT',
    },
    {
      name: 'name',
      type: 'TEXT',
      constraints: 'NOT NULL',
    },
    {
      name: 'personal_best_pace',
      type: 'REAL',
      constraints: 'DEFAULT 0.0',
    },
    {
      name: 'created_at',
      type: 'TIMESTAMP',
      constraints: 'DEFAULT CURRENT_TIMESTAMP',
    },
    {
      name: 'updated_at',
      type: 'TIMESTAMP',
      constraints: 'DEFAULT CURRENT_TIMESTAMP',
    },
  ],
};

/**
 * Telemetry Table Schema (GPS tracking data)
 */
export const TELEMETRY_SCHEMA: DBSchema = {
  name: 'telemetry',
  columns: [
    {
      name: 'id',
      type: 'INTEGER',
      constraints: 'PRIMARY KEY AUTOINCREMENT',
    },
    {
      name: 'latitude',
      type: 'REAL',
      constraints: 'NOT NULL',
    },
    {
      name: 'longitude',
      type: 'REAL',
      constraints: 'NOT NULL',
    },
    {
      name: 'timestamp',
      type: 'TIMESTAMP',
      constraints: 'NOT NULL',
    },
    {
      name: 'speed',
      type: 'REAL',
      constraints: 'DEFAULT 0.0',
    },
    {
      name: 'altitude',
      type: 'REAL',
      constraints: 'DEFAULT 0.0',
    },
    {
      name: 'accuracy',
      type: 'REAL',
      constraints: 'DEFAULT 0.0',
    },
    {
      name: 'run_session_id',
      type: 'INTEGER',
      constraints: 'REFERENCES run_sessions(id)',
    },
  ],
};

/**
 * Run Sessions Table Schema
 */
export const RUN_SESSIONS_SCHEMA: DBSchema = {
  name: 'run_sessions',
  columns: [
    {
      name: 'id',
      type: 'INTEGER',
      constraints: 'PRIMARY KEY AUTOINCREMENT',
    },
    {
      name: 'user_id',
      type: 'INTEGER',
      constraints: 'NOT NULL REFERENCES user_profile(id)',
    },
    {
      name: 'total_distance',
      type: 'REAL',
      constraints: 'DEFAULT 0.0',
    },
    {
      name: 'duration',
      type: 'INTEGER',
      constraints: 'DEFAULT 0',
    },
    {
      name: 'average_pace',
      type: 'REAL',
      constraints: 'DEFAULT 0.0',
    },
    {
      name: 'start_time',
      type: 'TIMESTAMP',
      constraints: 'NOT NULL DEFAULT CURRENT_TIMESTAMP',
    },
    {
      name: 'end_time',
      type: 'TIMESTAMP',
    },
    {
      name: 'status',
      type: 'TEXT',
      constraints: "DEFAULT 'active'",
    },
    {
      name: 'created_at',
      type: 'TIMESTAMP',
      constraints: 'DEFAULT CURRENT_TIMESTAMP',
    },
  ],
};

/**
 * All table schemas
 */
export const ALL_SCHEMAS = [USER_PROFILE_SCHEMA, TELEMETRY_SCHEMA, RUN_SESSIONS_SCHEMA];

/**
 * Generate CREATE TABLE SQL statement from schema
 */
export function generateCreateTableSQL(schema: DBSchema): string {
  const columnDefinitions = schema.columns
    .map((col) => {
      const constraints = col.constraints ? ` ${col.constraints}` : '';
      return `${col.name} ${col.type}${constraints}`;
    })
    .join(',\n  ');

  return `CREATE TABLE IF NOT EXISTS ${schema.name} (
  ${columnDefinitions}
);`;
}
