/**
 * User Service
 * Manages user profiles and preferences
 * Uses SQLite for persistent local storage
 */

import { SQLiteDatabase } from '../database/SQLiteDatabase';

export interface UserProfile {
  id?: number;
  name: string;
  personal_best_pace: number;
  created_at?: string;
  updated_at?: string;
}

class UserService {
  private db: SQLiteDatabase;
  private currentUser: UserProfile | null = null;

  constructor() {
    this.db = SQLiteDatabase.getInstance();
  }

  /**
   * Create a new user in the database
   * @param name - User's name
   * @param personalBestPace - User's best pace (optional, defaults to 0)
   * @returns Promise resolving to the created user profile with ID
   * @throws Error if database operation fails or validation fails
   */
  async createUser(name: string, personalBestPace: number = 0): Promise<UserProfile> {
    try {
      if (!name || name.trim().length === 0) {
        throw new Error('User name is required');
      }

      if (typeof personalBestPace !== 'number' || personalBestPace < 0) {
        throw new Error('Personal best pace must be a non-negative number');
      }

      const userData = {
        name: name.trim(),
        personal_best_pace: personalBestPace,
      };

      const userId = await this.db.insert('user_profile', userData);

      const newUser: UserProfile = {
        id: userId,
        ...userData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      console.log(`✓ User created with ID: ${userId}`);
      return newUser;
    } catch (error) {
      console.error('Error creating user:', error);
      throw new Error(
        `Failed to create user: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get the current user from the database (first user by default)
   * @returns Promise resolving to user profile or null if no user exists
   * @throws Error if database query fails
   */
  async getUser(): Promise<UserProfile | null> {
    try {
      // Try to fetch the first user
      const user = await this.db.queryOne<UserProfile>(
        'SELECT * FROM user_profile ORDER BY id ASC LIMIT 1'
      );

      if (user) {
        this.currentUser = user;
        console.log(`✓ Retrieved user: ${user.name}`);
      } else {
        console.log('⊘ No user found in database');
      }

      return user || null;
    } catch (error) {
      console.error('Error retrieving user:', error);
      throw new Error(
        `Failed to retrieve user: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get a user by specific ID
   * @param userId - User ID to retrieve
   * @returns Promise resolving to user profile or null if not found
   * @throws Error if database query fails
   */
  async getUserById(userId: number): Promise<UserProfile | null> {
    try {
      if (!userId || userId <= 0) {
        throw new Error('Valid user ID is required');
      }

      const user = await this.db.queryOne<UserProfile>(
        'SELECT * FROM user_profile WHERE id = ?',
        [userId]
      );

      if (user) {
        console.log(`✓ Retrieved user with ID: ${userId}`);
      }

      return user || null;
    } catch (error) {
      console.error(`Error retrieving user ${userId}:`, error);
      throw new Error(
        `Failed to retrieve user: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get all users from the database
   * @returns Promise resolving to array of user profiles
   * @throws Error if database query fails
   */
  async getAllUsers(): Promise<UserProfile[]> {
    try {
      const users = await this.db.query<UserProfile>(
        'SELECT * FROM user_profile ORDER BY created_at DESC'
      );
      console.log(`✓ Retrieved ${users.length} users`);
      return users;
    } catch (error) {
      console.error('Error retrieving all users:', error);
      throw new Error(
        `Failed to retrieve users: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Update user profile
   * @param userId - User ID to update
   * @param userData - Partial user data to update
   * @returns Promise resolving to updated user profile
   * @throws Error if database operation fails
   */
  async updateUser(userId: number, userData: Partial<UserProfile>): Promise<UserProfile> {
    try {
      if (!userId || userId <= 0) {
        throw new Error('Valid user ID is required');
      }

      const updateData: any = { ...userData };

      // Validate name if provided
      if (updateData.name !== undefined) {
        if (!updateData.name || updateData.name.trim().length === 0) {
          throw new Error('User name cannot be empty');
        }
        updateData.name = updateData.name.trim();
      }

      // Validate personal_best_pace if provided
      if (updateData.personal_best_pace !== undefined) {
        if (typeof updateData.personal_best_pace !== 'number' || updateData.personal_best_pace < 0) {
          throw new Error('Personal best pace must be a non-negative number');
        }
      }

      // Add updated_at timestamp
      updateData.updated_at = new Date().toISOString();

      await this.db.update('user_profile', updateData, 'id = ?', [userId]);

      // Fetch and return updated user
      const updatedUser = await this.getUserById(userId);

      if (!updatedUser) {
        throw new Error('User not found after update');
      }

      console.log(`✓ User ${userId} updated successfully`);
      return updatedUser;
    } catch (error) {
      console.error(`Error updating user ${userId}:`, error);
      throw new Error(
        `Failed to update user: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Update user's personal best pace
   * @param userId - User ID
   * @param newPace - New personal best pace value
   * @returns Promise resolving to updated user profile
   * @throws Error if database operation fails
   */
  async updatePersonalBestPace(userId: number, newPace: number): Promise<UserProfile> {
    try {
      if (!userId || userId <= 0) {
        throw new Error('Valid user ID is required');
      }

      if (typeof newPace !== 'number' || newPace < 0) {
        throw new Error('Personal best pace must be a non-negative number');
      }

      const updateData = {
        personal_best_pace: newPace,
        updated_at: new Date().toISOString(),
      };

      await this.db.update('user_profile', updateData, 'id = ?', [userId]);

      const updatedUser = await this.getUserById(userId);

      if (!updatedUser) {
        throw new Error('User not found after update');
      }

      console.log(`✓ Personal best pace updated for user ${userId}: ${newPace}`);
      return updatedUser;
    } catch (error) {
      console.error(`Error updating personal best pace for user ${userId}:`, error);
      throw new Error(
        `Failed to update personal best pace: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Delete a user by ID
   * @param userId - User ID to delete
   * @returns Promise resolving to number of rows affected
   * @throws Error if database operation fails
   */
  async deleteUser(userId: number): Promise<number> {
    try {
      if (!userId || userId <= 0) {
        throw new Error('Valid user ID is required');
      }

      const rowsAffected = await this.db.delete('user_profile', 'id = ?', [userId]);

      if (this.currentUser?.id === userId) {
        this.currentUser = null;
      }

      console.log(`✓ User ${userId} deleted successfully`);
      return rowsAffected;
    } catch (error) {
      console.error(`Error deleting user ${userId}:`, error);
      throw new Error(
        `Failed to delete user: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get count of users
   * @returns Promise resolving to count of users in database
   * @throws Error if database query fails
   */
  async getUserCount(): Promise<number> {
    try {
      const result = await this.db.queryOne<{ count: number }>(
        'SELECT COUNT(*) as count FROM user_profile'
      );
      const count = result?.count ?? 0;
      console.log(`✓ Total users in database: ${count}`);
      return count;
    } catch (error) {
      console.error('Error getting user count:', error);
      throw new Error(
        `Failed to get user count: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Check if user exists by ID
   * @param userId - User ID to check
   * @returns Promise resolving to boolean
   * @throws Error if database query fails
   */
  async userExists(userId: number): Promise<boolean> {
    try {
      if (!userId || userId <= 0) {
        return false;
      }

      const result = await this.db.queryOne<{ count: number }>(
        'SELECT COUNT(*) as count FROM user_profile WHERE id = ?',
        [userId]
      );

      return (result?.count ?? 0) > 0;
    } catch (error) {
      console.error(`Error checking if user ${userId} exists:`, error);
      throw new Error(
        `Failed to check user existence: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}

// Export singleton instance
export const userService = new UserService();

export default UserService;
