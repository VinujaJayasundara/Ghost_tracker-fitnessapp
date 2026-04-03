/**
 * Fitness Store Context
 * Global state management for fitness app using Zustand
 */

import { create } from 'zustand';
import { User, WorkoutSession, DailyStats, FitnessGoal } from '../types';

interface FitnessStore {
  // User
  user: User | null;
  setUser: (user: User | null) => void;

  // Workouts
  workouts: WorkoutSession[];
  setWorkouts: (workouts: WorkoutSession[]) => void;
  addWorkout: (workout: WorkoutSession) => void;
  removeWorkout: (id: string) => void;

  // Daily Stats
  stats: DailyStats | null;
  setStats: (stats: DailyStats | null) => void;

  // Goals
  goals: FitnessGoal[];
  setGoals: (goals: FitnessGoal[]) => void;
  addGoal: (goal: FitnessGoal) => void;

  // Loading states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // Error handling
  error: string | null;
  setError: (error: string | null) => void;

  // Cleanup
  reset: () => void;
}

export const useFitnessStore = create<FitnessStore>((set) => ({
  // User
  user: null,
  setUser: (user) => set({ user }),

  // Workouts
  workouts: [],
  setWorkouts: (workouts) => set({ workouts }),
  addWorkout: (workout) => set((state) => ({ workouts: [workout, ...state.workouts] })),
  removeWorkout: (id) =>
    set((state) => ({
      workouts: state.workouts.filter((w) => w.id !== id),
    })),

  // Daily Stats
  stats: null,
  setStats: (stats) => set({ stats }),

  // Goals
  goals: [],
  setGoals: (goals) => set({ goals }),
  addGoal: (goal) => set((state) => ({ goals: [goal, ...state.goals] })),

  // Loading states
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  // Error handling
  error: null,
  setError: (error) => set({ error }),

  // Cleanup
  reset: () =>
    set({
      user: null,
      workouts: [],
      stats: null,
      goals: [],
      isLoading: false,
      error: null,
    }),
}));
