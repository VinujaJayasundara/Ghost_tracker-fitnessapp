/**
 * Database Hooks
 * React hooks for database operations
 */

import { useState, useCallback } from 'react';
import {
  UserProfileQueries,
  TelemetryQueries,
  RunSessionQueries,
  UserProfile,
  Telemetry,
  RunSession,
  RunSessionStats,
} from './queries';

/**
 * Hook for user profile operations
 */
export function useUserProfile() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await UserProfileQueries.getAll();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserById = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      return await UserProfileQueries.getById(id);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (name: string, personalBestPace?: number) => {
    try {
      setLoading(true);
      setError(null);
      const id = await UserProfileQueries.create(name, personalBestPace);
      await fetchUsers();
      return id;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  const updateUser = useCallback(async (id: number, data: Partial<UserProfile>) => {
    try {
      setLoading(true);
      setError(null);
      await UserProfileQueries.update(id, data);
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  const deleteUser = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      await UserProfileQueries.delete(id);
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    fetchUsers,
    fetchUserById,
    createUser,
    updateUser,
    deleteUser,
  };
}

/**
 * Hook for telemetry operations
 */
export function useTelemetry() {
  const [telemetry, setTelemetry] = useState<Telemetry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchTelemetryByRunSession = useCallback(async (runSessionId: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await TelemetryQueries.getByRunSession(runSessionId);
      setTelemetry(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRecentTelemetry = useCallback(async (limit?: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await TelemetryQueries.getRecent(limit);
      setTelemetry(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  const addTelemetry = useCallback(async (data: Omit<Telemetry, 'id'>) => {
    try {
      setLoading(true);
      setError(null);
      const id = await TelemetryQueries.add(data);
      return id;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    telemetry,
    loading,
    error,
    fetchTelemetryByRunSession,
    fetchRecentTelemetry,
    addTelemetry,
  };
}

/**
 * Hook for run session operations
 */
export function useRunSession() {
  const [sessions, setSessions] = useState<RunSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchSessionsByUserId = useCallback(async (userId: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await RunSessionQueries.getByUserId(userId);
      setSessions(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await RunSessionQueries.getAll();
      setSessions(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  const createSession = useCallback(async (data: Omit<RunSession, 'id' | 'created_at'>) => {
    try {
      setLoading(true);
      setError(null);
      const id = await RunSessionQueries.create(data);
      return id;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const endSession = useCallback(async (sessionId: number) => {
    try {
      setLoading(true);
      setError(null);
      await RunSessionQueries.endSession(sessionId);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getSessionStats = useCallback(async (userId: number): Promise<RunSessionStats | null> => {
    try {
      setLoading(true);
      setError(null);
      return await RunSessionQueries.getUserStats(userId);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    sessions,
    loading,
    error,
    fetchSessionsByUserId,
    fetchAllSessions,
    createSession,
    endSession,
    getSessionStats,
  };
}
