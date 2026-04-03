/**
 * Global type definitions for the application
 */

export interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  weight: number; // in kg
  height: number; // in cm
  goal: 'lose' | 'maintain' | 'gain';
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkoutSession {
  id: string;
  userId: string;
  type: 'cardio' | 'strength' | 'flexibility' | 'sports';
  name: string;
  duration: number; // in minutes
  caloriesBurned: number;
  intensity: 'low' | 'moderate' | 'high';
  notes?: string;
  timestamp: Date;
  exercises?: Exercise[];
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number; // in kg
  duration?: number; // in seconds
  distance?: number; // in km
}

export interface DailyStats {
  date: Date;
  userId: string;
  caloriesBurned: number;
  stepsCount: number;
  waterIntake: number; // in ml
  sleepDuration: number; // in hours
  workoutCount: number;
}

export interface FitnessGoal {
  id: string;
  userId: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline: Date;
  status: 'active' | 'completed' | 'abandoned';
  createdAt: Date;
}

export type RootStackParamList = {
  Home: undefined;
  WorkoutDetail: { id: string };
  AddWorkout: undefined;
  Profile: undefined;
  Settings: undefined;
};

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}
