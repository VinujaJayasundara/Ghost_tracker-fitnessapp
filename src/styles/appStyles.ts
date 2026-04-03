/**
 * App Styles
 * Global style definitions for the application
 */

import { StyleSheet } from 'react-native';

export const appNameStyleSheet = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f7',
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#2c3e50',
  },
});

export const colors = {
  primary: '#3498db',
  secondary: '#2c3e50',
  danger: '#e74c3c',
  success: '#2ecc71',
  warning: '#f39c12',
  background: '#f5f6f7',
  cardBackground: '#fff',
  text: '#2c3e50',
  lightText: '#95a5a6',
  border: '#ecf0f1',
};

export const typography = {
  h1: {
    fontSize: 28,
    fontWeight: '700' as const,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600' as const,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
  },
  small: {
    fontSize: 12,
    fontWeight: '400' as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};
