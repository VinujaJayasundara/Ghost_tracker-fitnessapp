/**
 * Navigation Types and Configuration
 */

import {
  NavigationContainer,
  NavigationProp,
  useNavigation,
} from '@react-navigation/native';

/**
 * Root Stack parameter list for type-safe navigation
 */
export type RootStackParamList = {
  Home: undefined;
  // Add other screens here as they are created
};

export type RootNavigationProp = NavigationProp<RootStackParamList>;

export function useAppNavigation() {
  return useNavigation<RootNavigationProp>();
}

export { NavigationContainer };
