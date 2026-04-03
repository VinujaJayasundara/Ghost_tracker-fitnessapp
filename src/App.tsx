/**
 * Main App Component
 * Root component for the React Native application
 */

import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, StatusBar, View, Text, ScrollView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { RootNavigator } from '@navigation/RootNavigator';
import { initializeDatabase, closeDatabase } from '@database/index';

interface AppError {
  message: string;
  stack?: string;
}

export function App(): React.ReactElement {
  const [error, setError] = useState<AppError | null>(null);

  useEffect(() => {
    // Initialize app
    initializeApp();

    // Cleanup on app unmount
    return cleanup;
  }, []);

  const initializeApp = async () => {
    try {
      console.log('Starting app initialization...');
      
      // Initialize database (skip errors on mobile)
      try {
        await initializeDatabase();
      } catch (dbError) {
        console.warn('Database init failed, continuing without DB:', dbError);
      }
      
      console.log('App initialized successfully');
    } catch (err: unknown) {
      const errorObj = err instanceof Error ? { message: err.message, stack: err.stack } : { message: String(err) };
      console.error('Failed to initialize app:', errorObj);
      setError(errorObj);
    }
  };

  const cleanup = () => {
    // Close database connection on app unmount
    closeDatabase().catch((err) => console.error('Error closing database:', err));
  };

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#e74c3c" translucent={false} />
        <ScrollView style={styles.errorContainer}>
          <Text style={styles.errorTitle}>App Initialization Error</Text>
          <Text style={styles.errorMessage}>{error.message}</Text>
          {error.stack && <Text style={styles.errorStack}>{error.stack}</Text>}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#2c3e50"
        translucent={false}
      />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2c3e50',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#e74c3c',
    padding: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  errorMessage: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 16,
    lineHeight: 20,
  },
  errorStack: {
    fontSize: 11,
    color: '#fff',
    opacity: 0.8,
    fontFamily: 'monospace',
    lineHeight: 16,
  }
});

export default App;
