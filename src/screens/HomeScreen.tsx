/**
 * Home Screen
 * Main dashboard showing user stats and recent workouts
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { StatCard, Button, LoadingSpinner } from '@components/index';
import { useRunSession, useUserProfile } from '@database/hooks';
import type { RootStackParamList } from '../types';
import type { StackScreenProps } from '@react-navigation/stack';

type HomeScreenProps = StackScreenProps<RootStackParamList, 'Home'>;

interface WorkoutItem {
  id: string;
  name: string;
  type: string;
  duration: number;
  distance: number;
  pace: number;
  time: string;
}

const HomeScreen: React.FC<HomeScreenProps> = ({  }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [workoutItems, setWorkoutItems] = useState<WorkoutItem[]>([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalDistance: 0,
    totalDuration: 0,
    averagePace: 0,
  });
  const [currentUser, setCurrentUser] = useState<{ name: string; pace: number } | null>(null);

  const isWeb = Platform.OS === 'web';

  const { sessions, loading, fetchAllSessions, getSessionStats } = useRunSession();
  const { users, fetchUsers } = useUserProfile();

  // Demo data for web
  const demoWorkoutItems: WorkoutItem[] = [
    {
      id: '1',
      name: '5.2km Run',
      type: 'cardio',
      duration: 3000,
      distance: 5.2,
      pace: 5.74,
      time: 'Today',
    },
    {
      id: '2',
      name: '8.5km Run',
      type: 'cardio',
      duration: 4800,
      distance: 8.5,
      pace: 5.6,
      time: 'Yesterday',
    },
    {
      id: '3',
      name: '3.2km Run',
      type: 'cardio',
      duration: 1800,
      distance: 3.2,
      pace: 5.9,
      time: '2 days ago',
    },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (isWeb) {
        // Use demo data on web
        setCurrentUser({
          name: 'Runner',
          pace: 5.74,
        });
        setStats({
          totalSessions: 3,
          totalDistance: 16.9,
          totalDuration: 9600,
          averagePace: 5.74,
        });
        setWorkoutItems(demoWorkoutItems);
        return;
      }

      // Load users
      await fetchUsers();

      // Load all sessions
      await fetchAllSessions();
    } catch (error) {
      console.error('Error loading data:', error);
      // Fallback to demo data if there's an error
      if (isWeb) {
        setCurrentUser({
          name: 'Runner',
          pace: 5.74,
        });
        setStats({
          totalSessions: 3,
          totalDistance: 16.9,
          totalDuration: 9600,
          averagePace: 5.74,
        });
        setWorkoutItems(demoWorkoutItems);
      }
    }
  };

  useEffect(() => {
    if (isWeb) {
      return; // Skip on web, we already set demo data
    }
    if (sessions.length > 0 && users.length > 0) {
      updateUIData();
    }
  }, [sessions, users]);

  const updateUIData = async () => {
    try {
      // Get first user (or create one if none exists)
      let user = users[0];

      if (!user) {
        // Create default user if none exists
        // This is handled by seedInitialData in database initialization
        return;
      }

      setCurrentUser({
        name: user.name,
        pace: user.personal_best_pace,
      });

      // Get user stats
      const userStats = await getSessionStats(user.id);
      if (userStats) {
        setStats(userStats);
      }

      // Convert sessions to workout items
      const items: WorkoutItem[] = sessions
        .filter((s) => s.status === 'completed')
        .slice(0, 5) // Show last 5
        .map((session) => ({
          id: session.id.toString(),
          name: `${session.total_distance}km Run`,
          type: 'cardio',
          duration: session.duration,
          distance: session.total_distance,
          pace: session.average_pace,
          time: formatSessionTime(session.start_time),
        }));

      setWorkoutItems(items);
    } catch (error) {
      console.error('Error updating UI:', error);
    }
  };

  const formatSessionTime = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diff = now.getTime() - date.getTime();

      if (diff < 3600000) {
        return 'Today';
      } else if (diff < 86400000) {
        return 'Yesterday';
      } else {
        const days = Math.floor(diff / 86400000);
        return `${days} days ago`;
      }
    } catch {
      return 'Unknown';
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddWorkout = () => {
    // navigation.navigate('AddWorkout');
    console.log('Navigate to AddWorkout screen');
  };

  const handleWorkoutPress = (id: string) => {
    // navigation.navigate('WorkoutDetail', { id });
    console.log('Navigate to WorkoutDetail screen:', id);
  };

  if (loading && sessions.length === 0) {
    return <LoadingSpinner />;
  }

  const renderWorkoutItem = ({ item }: { item: WorkoutItem }) => (
    <TouchableOpacity
      style={styles.workoutItem}
      onPress={() => handleWorkoutPress(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.workoutIconContainer}>
        <Text style={styles.workoutIcon}>🏃</Text>
      </View>
      <View style={styles.workoutDetails}>
        <Text style={styles.workoutName}>{item.name}</Text>
        <Text style={styles.workoutTime}>{item.time}</Text>
      </View>
      <View style={styles.workoutMetrics}>
        <Text style={styles.workoutDuration}>{Math.round(item.duration / 60)}m</Text>
        <Text style={styles.workoutPace}>
          {item.pace.toFixed(1)} min/km
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      {/* Header Section */}
      <View style={styles.headerSection}>
        <Text style={styles.greeting}>
          Welcome back, {currentUser?.name || 'Runner'}! 👋
        </Text>
        <Text style={styles.date}>Keep crushing your fitness goals</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard
          title="Total Distance"
          value={stats.totalDistance.toFixed(1)}
          unit="km"
          icon="📏"
          color="#e74c3c"
          trend="up"
        />
        <StatCard
          title="Sessions"
          value={stats.totalSessions}
          unit="completed"
          icon="💪"
          color="#3498db"
          trend={stats.totalSessions > 0 ? 'up' : 'neutral'}
        />
        <StatCard
          title="Total Time"
          value={Math.round(stats.totalDuration / 3600)}
          unit="hours"
          icon="⏱️"
          color="#2ecc71"
          trend="up"
        />
        <StatCard
          title="Best Pace"
          value={currentUser?.pace.toFixed(1) || '0'}
          unit="min/km"
          icon="🎯"
          color="#f39c12"
          trend="down"
        />
      </View>

      {/* Recent Workouts Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Runs</Text>
          <TouchableOpacity>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>
        {workoutItems.length > 0 ? (
          <FlatList
            data={workoutItems}
            renderItem={renderWorkoutItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            nestedScrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No runs yet. Start your first run!</Text>
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Button
          title="+ Log New Run"
          onPress={handleAddWorkout}
          variant="primary"
          size="large"
          style={styles.actionButton}
        />
      </View>

      {/* Goals Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Goal</Text>
        <View style={styles.goalCard}>
          <View style={styles.goalHeader}>
            <Text style={styles.goalTitle}>Weekly Distance</Text>
            <Text style={styles.goalProgress}>
              {Math.round((stats.totalDistance / 20) * 100)}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${Math.min((stats.totalDistance / 20) * 100, 100)}%` }]}
            />
          </View>
          <Text style={styles.goalSubtext}>
            {stats.totalDistance.toFixed(1)}km of 20km target
          </Text>
        </View>
      </View>

      {/* Footer Spacing */}
      <View style={{ height: 20 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f7',
  },
  headerSection: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
    backgroundColor: '#2c3e50',
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: '#bdc3c7',
  },
  statsGrid: {
    paddingHorizontal: 8,
    paddingTop: 16,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2c3e50',
  },
  viewAll: {
    fontSize: 14,
    color: '#3498db',
    fontWeight: '600',
  },
  actionButton: {
    width: '100%',
  },
  workoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginVertical: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  workoutIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ecf0f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  workoutIcon: {
    fontSize: 24,
  },
  workoutDetails: {
    flex: 1,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  workoutTime: {
    fontSize: 12,
    color: '#95a5a6',
  },
  workoutMetrics: {
    alignItems: 'flex-end',
  },
  workoutDuration: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 2,
  },
  workoutPace: {
    fontSize: 12,
    color: '#e74c3c',
    fontWeight: '600',
  },
  goalCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  goalProgress: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2ecc71',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#ecf0f1',
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2ecc71',
    borderRadius: 4,
  },
  goalSubtext: {
    fontSize: 12,
    color: '#95a5a6',
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#95a5a6',
    fontStyle: 'italic',
  },
});

export default HomeScreen;
