/**
 * SQLite Database Connection & Management
 * Handles database initialization, queries, and transactions
 */

import SQLite from 'react-native-sqlite-storage';
import { generateCreateTableSQL, ALL_SCHEMAS } from './schema';

/**
 * SQLite Database Class
 * Manages database connection and operations
 */
export class SQLiteDatabase {
  private static instance: SQLiteDatabase;
  private db: any | null = null;
  private isInitialized: boolean = false;
  private initPromise: Promise<void> | null = null;

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): SQLiteDatabase {
    if (!SQLiteDatabase.instance) {
      SQLiteDatabase.instance = new SQLiteDatabase();
    }
    return SQLiteDatabase.instance;
  }

  /**
   * Initialize database connection
   * Creates tables if they don't exist
   */
  async initialize(): Promise<void> {
    // Return existing promise if already initializing
    if (this.initPromise) {
      return this.initPromise;
    }

    if (this.isInitialized && this.db) {
      console.log('Database already initialized');
      return;
    }

    this.initPromise = this._performInitialization();
    return this.initPromise;
  }

  private async _performInitialization(): Promise<void> {
    try {
      console.log('Initializing SQLite database...');

      // Enable debug mode if needed
      SQLite.DEBUG(false);

      // Open or create database
      this.db = await SQLite.openDatabase({
        name: 'ghost_tracker.db',
        location: 'default',
        createFromLocation: undefined,
      });

      if (!this.db) {
        throw new Error('Failed to open database');
      }

      console.log('Database opened successfully');

      // Create tables
      await this.createTables();

      this.isInitialized = true;
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  /**
   * Create all tables from schemas
   */
  private async createTables(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      for (const schema of ALL_SCHEMAS) {
        const sql = generateCreateTableSQL(schema);
        await this.execute(sql);
        console.log(`✓ Table '${schema.name}' ready`);
      }
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  /**
   * Execute SQL statement (INSERT, UPDATE, DELETE)
   */
  async execute(sql: string, params: any[] = []): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    try {
      await this.db.executeSql(sql, params);
    } catch (error) {
      console.error('SQL execution error:', { sql, params, error });
      throw this.handleError(error);
    }
  }

  /**
   * Query database and return results
   */
  async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    try {
      const result = await this.db.executeSql(sql, params);

      if (!result || result.length === 0) {
        return [];
      }

      const rows = result[0].rows;
      const data: T[] = [];

      for (let i = 0; i < rows.length; i++) {
        data.push(rows.item(i) as T);
      }

      return data;
    } catch (error) {
      console.error('Query error:', { sql, params, error });
      throw this.handleError(error);
    }
  }

  /**
   * Query single row
   */
  async queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    const results = await this.query<T>(sql, params);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Insert data and return inserted ID
   */
  async insert(table: string, data: Record<string, any>): Promise<number> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = columns.map(() => '?').join(',');

    const sql = `INSERT INTO ${table} (${columns.join(',')}) VALUES (${placeholders})`;

    try {
      const result = await this.db?.executeSql(sql, values);
      return result?.[0].insertId ?? 0;
    } catch (error) {
      console.error('Insert error:', { table, data, error });
      throw this.handleError(error);
    }
  }

  /**
   * Update data
   */
  async update(
    table: string,
    data: Record<string, any>,
    whereClause: string,
    whereParams: any[] = []
  ): Promise<number> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const setClause = columns.map((col) => `${col} = ?`).join(',');

    const sql = `UPDATE ${table} SET ${setClause} WHERE ${whereClause}`;

    try {
      const result = await this.db?.executeSql(sql, [...values, ...whereParams]);
      return result?.[0].rowsAffected ?? 0;
    } catch (error) {
      console.error('Update error:', { table, data, whereClause, error });
      throw this.handleError(error);
    }
  }

  /**
   * Delete data
   */
  async delete(table: string, whereClause: string, params: any[] = []): Promise<number> {
    const sql = `DELETE FROM ${table} WHERE ${whereClause}`;

    try {
      const result = await this.db?.executeSql(sql, params);
      return result?.[0].rowsAffected ?? 0;
    } catch (error) {
      console.error('Delete error:', { table, whereClause, error });
      throw this.handleError(error);
    }
  }

  /**
   * Begin transaction
   */
  async beginTransaction(): Promise<void> {
    await this.execute('BEGIN TRANSACTION');
  }

  /**
   * Commit transaction
   */
  async commit(): Promise<void> {
    await this.execute('COMMIT');
  }

  /**
   * Rollback transaction
   */
  async rollback(): Promise<void> {
    await this.execute('ROLLBACK');
  }

  /**
   * Execute transaction with callback
   */
  async transaction<T>(callback: () => Promise<T>): Promise<T> {
    try {
      await this.beginTransaction();
      const result = await callback();
      await this.commit();
      return result;
    } catch (error) {
      await this.rollback();
      throw error;
    }
  }

  /**
   * Clear all data from table
   */
  async clearTable(table: string): Promise<void> {
    await this.execute(`DELETE FROM ${table}`);
  }

  /**
   * Drop table
   */
  async dropTable(table: string): Promise<void> {
    await this.execute(`DROP TABLE IF EXISTS ${table}`);
  }

  /**
   * Get database info
   */
  async getInfo(): Promise<Record<string, any>> {
    try {
      const tables = await this.query<{ name: string }>(
        `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`
      );

      return {
        isInitialized: this.isInitialized,
        tables: tables.map((t) => t.name),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error getting database info:', error);
      throw error;
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      try {
        await this.db.close();
        this.db = null;
        this.isInitialized = false;
        console.log('Database closed');
      } catch (error) {
        console.error('Error closing database:', error);
        throw error;
      }
    }
  }

  /**
   * Check if database is initialized
   */
  isReady(): boolean {
    return this.isInitialized && this.db !== null;
  }

  /**
   * Handle database errors
   */
  private handleError(error: any): Error {
    if (error instanceof Error) {
      return error;
    }

    if (error && typeof error === 'object') {
      const message = error.message || JSON.stringify(error);
      return new Error(`Database Error: ${message}`);
    }

    return new Error(`Unknown database error: ${error}`);
  }
}

/**
 * Export singleton instance
 */
export const db = SQLiteDatabase.getInstance();
