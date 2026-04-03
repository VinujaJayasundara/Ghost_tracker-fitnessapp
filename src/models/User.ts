import { User } from '../types';

/**
 * User Model
 * Handles user data structure and related operations
 */

export class UserModel {
  static createUser(data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const now = new Date();
    return {
      id: `user_${Date.now()}`,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
  }

  static calculateBMI(weight: number, height: number): number {
    // height is in cm, convert to m
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
  }

  static getCalorieTarget(user: User): number {
    // Basic BMR (Basal Metabolic Rate) calculation using Mifflin-St Jeor equation
    const bmr = user.age < 30 
      ? 10 * user.weight + 6.25 * user.height - 5 * user.age + 5
      : 10 * user.weight + 6.25 * user.height - 5 * user.age - 161;

    // Activity multiplier (1.55 = moderate exercise)
    const tdee = bmr * 1.55;

    // Adjust based on goal
    switch (user.goal) {
      case 'lose':
        return Math.round(tdee - 500); // 500 calorie deficit
      case 'gain':
        return Math.round(tdee + 500); // 500 calorie surplus
      default:
        return Math.round(tdee);
    }
  }

  static isGoalMet(user: User, caloriesBurned: number): boolean {
    const target = this.getCalorieTarget(user);
    return caloriesBurned >= target;
  }
}
