import { WorkoutSession } from '../types';

/**
 * Workout Model
 * Handles workout session data and calculations
 */

export class WorkoutModel {
  static createWorkout(data: Omit<WorkoutSession, 'id' | 'timestamp'>): WorkoutSession {
    return {
      id: `workout_${Date.now()}`,
      ...data,
      timestamp: new Date(),
    };
  }

  static calculateIntensity(caloriesBurned: number, duration: number): 'low' | 'moderate' | 'high' {
    const caloriesPerMinute = caloriesBurned / duration;

    if (caloriesPerMinute >= 15) {
      return 'high';
    } else if (caloriesPerMinute >= 8) {
      return 'moderate';
    } else {
      return 'low';
    }
  }

  static getWorkoutEmoji(type: WorkoutSession['type']): string {
    const emojis: Record<WorkoutSession['type'], string> = {
      cardio: '🏃',
      strength: '💪',
      flexibility: '🧘',
      sports: '⚽',
    };
    return emojis[type];
  }

  static formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }
}
