/**
 * Root Navigation Stack
 * Main navigation structure for the application
 */

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import type { RootStackParamList } from '../types';

import HomeScreen from '@screens/HomeScreen';
// import WorkoutDetailScreen from '@screens/WorkoutDetailScreen';
// import AddWorkoutScreen from '@screens/AddWorkoutScreen';
// import ProfileScreen from '@screens/ProfileScreen';
// import SettingsScreen from '@screens/SettingsScreen';

const Stack = createStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#2c3e50',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Ghost Tracker',
          headerTitleAlign: 'center',
        }}
      />
      {/* Add other screens as they are created */}
      {/* <Stack.Screen
        name="WorkoutDetail"
        component={WorkoutDetailScreen}
        options={{
          title: 'Workout Details',
        }}
      />
      <Stack.Screen
        name="AddWorkout"
        component={AddWorkoutScreen}
        options={{
          title: 'Log Workout',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
        }}
      /> */}
    </Stack.Navigator>
  );
}
