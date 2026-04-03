import { User, WorkoutSession, DailyStats, FitnessGoal } from '../types';
import { apiService } from './ApiService';

/**
 * Fitness Service
 * Handles fitness-related API calls
 */

class FitnessService {
  private endpoint = '/api/fitness';

  // User endpoints
  async getUserProfile(userId: string): Promise<User> {
    const response = await apiService.get<User>(`${this.endpoint}/users/${userId}`);
    if (!response.success) throw new Error(response.error);
    return response.data!;
  }

  async updateUserProfile(userId: string, data: Partial<User>): Promise<User> {
    const response = await apiService.put<User>(`${this.endpoint}/users/${userId}`, data);
    if (!response.success) throw new Error(response.error);
    return response.data!;
  }

  // Workout endpoints
  async getWorkoutSessions(userId: string): Promise<WorkoutSession[]> {
    const response = await apiService.get<WorkoutSession[]>(
      `${this.endpoint}/users/${userId}/workouts`
    );
    if (!response.success) throw new Error(response.error);
    return response.data || [];
  }

  async createWorkoutSession(userId: string, data: Omit<WorkoutSession, 'id' | 'userId'>): Promise<WorkoutSession> {
    const response = await apiService.post<WorkoutSession>(
      `${this.endpoint}/users/${userId}/workouts`,
      data
    );
    if (!response.success) throw new Error(response.error);
    return response.data!;
  }

  async updateWorkoutSession(userId: string, workoutId: string, data: Partial<WorkoutSession>): Promise<WorkoutSession> {
    const response = await apiService.put<WorkoutSession>(
      `${this.endpoint}/users/${userId}/workouts/${workoutId}`,
      data
    );
    if (!response.success) throw new Error(response.error);
    return response.data!;
  }

  async deleteWorkoutSession(userId: string, workoutId: string): Promise<void> {
    const response = await apiService.delete(
      `${this.endpoint}/users/${userId}/workouts/${workoutId}`
    );
    if (!response.success) throw new Error(response.error);
  }

  // Stats endpoints
  async getDailyStats(userId: string, date: Date): Promise<DailyStats> {
    const dateStr = date.toISOString().split('T')[0];
    const response = await apiService.get<DailyStats>(
      `${this.endpoint}/users/${userId}/stats/${dateStr}`
    );
    if (!response.success) throw new Error(response.error);
    return response.data!;
  }

  async getMonthlyStats(userId: string, month: number, year: number): Promise<DailyStats[]> {
    const response = await apiService.get<DailyStats[]>(
      `${this.endpoint}/users/${userId}/stats/monthly`,
      { month, year }
    );
    if (!response.success) throw new Error(response.error);
    return response.data || [];
  }

  // Goals endpoints
  async getFitnessGoals(userId: string): Promise<FitnessGoal[]> {
    const response = await apiService.get<FitnessGoal[]>(
      `${this.endpoint}/users/${userId}/goals`
    );
    if (!response.success) throw new Error(response.error);
    return response.data || [];
  }

  async createFitnessGoal(userId: string, data: Omit<FitnessGoal, 'id' | 'userId' | 'createdAt'>): Promise<FitnessGoal> {
    const response = await apiService.post<FitnessGoal>(
      `${this.endpoint}/users/${userId}/goals`,
      data
    );
    if (!response.success) throw new Error(response.error);
    return response.data!;
  }

  async updateFitnessGoal(userId: string, goalId: string, data: Partial<FitnessGoal>): Promise<FitnessGoal> {
    const response = await apiService.put<FitnessGoal>(
      `${this.endpoint}/users/${userId}/goals/${goalId}`,
      data
    );
    if (!response.success) throw new Error(response.error);
    return response.data!;
  }
}

export const fitnessService = new FitnessService();
