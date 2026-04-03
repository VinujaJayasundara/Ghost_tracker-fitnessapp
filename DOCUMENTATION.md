/**
 * Project Documentation
 * Overview and quick reference guide
 */

# Project Documentation

## Quick Navigation

- [Structure](#structure)
- [Components](#components)
- [Services](#services)
- [Models](#models)
- [State Management](#state-management)
- [Navigation](#navigation)
- [Utilities](#utilities)

## Structure

The project follows a modular architecture with clear separation of concerns:

```
src/
├── components/     # Reusable UI components
├── screens/        # Full-screen components
├── services/       # API and business logic
├── models/         # Data models with methods
├── database/       # Database setup and config
├── context/        # Global state (Zustand)
├── navigation/     # Navigation configuration
├── utils/          # Helper functions
├── types/          # TypeScript definitions
└── styles/         # Global styles
```

## Components

### StatCard
Displays fitness statistics with optional trend indicators.

**Props:**
- `title` (string) - Card title
- `value` (number|string) - Stat value
- `unit` (string, optional) - Unit label
- `icon` (string) - Emoji icon
- `color` (string) - Left border color
- `trend` ('up'|'down'|'neutral', optional) - Trend direction

**Example:**
```typescript
<StatCard
  title="Calories"
  value={1250}
  unit="kcal"
  icon="🔥"
  color="#e74c3c"
  trend="up"
/>
```

### Button
Versatile button with multiple variants and sizes.

**Props:**
- `title` (string) - Button text
- `onPress` (function) - Click handler
- `variant` ('primary'|'secondary'|'danger') - Style variant
- `size` ('small'|'medium'|'large') - Button size
- `disabled` (boolean) - Disable button
- `loading` (boolean) - Show loading spinner
- `style` (ViewStyle) - Custom styles

### LoadingSpinner
Centered activity indicator component.

**Props:**
- `size` ('small'|'large') - Spinner size
- `color` (string) - Spinner color

## Services

### ApiService
HTTP client with request/response interceptors.

**Methods:**
```typescript
apiService.get<T>(url, params?)
apiService.post<T>(url, data?)
apiService.put<T>(url, data?)
apiService.delete<T>(url)
apiService.setAuthToken(token)
apiService.removeAuthToken()
```

### StorageService
Local persistence layer (AsyncStorage wrapper).

**Methods:**
```typescript
storageService.setItem(key, value)
storageService.getItem<T>(key)
storageService.removeItem(key)
storageService.clear()
storageService.getAllKeys()
```

### FitnessService
Fitness-specific API endpoints.

**Methods:**
```typescript
fitnessService.getUserProfile(userId)
fitnessService.getWorkoutSessions(userId)
fitnessService.createWorkoutSession(userId, data)
fitnessService.getDailyStats(userId, date)
fitnessService.getFitnessGoals(userId)
```

## Models

### UserModel
Handles user data and calculations.

**Methods:**
```typescript
UserModel.createUser(data)
UserModel.calculateBMI(weight, height)
UserModel.getCalorieTarget(user)
UserModel.isGoalMet(user, caloriesBurned)
```

### WorkoutModel
Workout session utilities.

**Methods:**
```typescript
WorkoutModel.createWorkout(data)
WorkoutModel.calculateIntensity(calories, duration)
WorkoutModel.getWorkoutEmoji(type)
WorkoutModel.formatDuration(minutes)
```

## State Management

Using Zustand for simple, scalable state management.

```typescript
import { useFitnessStore } from '@context/FitnessStore';

function Component() {
  const { user, workouts, setUser, addWorkout } = useFitnessStore();
  // Use state and actions
}
```

### Store Structure

```typescript
{
  user: User | null                    // Current user
  workouts: WorkoutSession[]           // User workouts
  stats: DailyStats | null            // Daily statistics
  goals: FitnessGoal[]                // User goals
  isLoading: boolean                  // Loading state
  error: string | null                // Error message
  
  // Actions
  setUser(user)
  setWorkouts(workouts)
  addWorkout(workout)
  removeWorkout(id)
  setStats(stats)
  setGoals(goals)
  addGoal(goal)
  setIsLoading(loading)
  setError(error)
  reset()
}
```

## Navigation

### RootNavigator
Main stack navigator with screens:

- `Home` - Dashboard with stats and workouts
- `WorkoutDetail` - Detailed workout view
- `AddWorkout` - Log new workout
- `Profile` - User profile
- `Settings` - App settings

### Usage

```typescript
import { useAppNavigation } from '@navigation/types';

function MyComponent() {
  const navigation = useAppNavigation();
  
  navigation.navigate('Home');
  navigation.push('WorkoutDetail', { id: '123' });
  navigation.goBack();
}
```

## Utilities

### DateUtils
Date/time operations.

```typescript
DateUtils.format(date, 'MMM DD, YYYY')
DateUtils.fromNow(date)
DateUtils.startOfDay(date)
DateUtils.endOfDay(date)
DateUtils.isToday(date)
DateUtils.getDayName(date)
DateUtils.addDays(date, 5)
DateUtils.diffInDays(date1, date2)
```

### NumberUtils
Number formatting and calculations.

```typescript
NumberUtils.round(value, decimals)
NumberUtils.formatCurrency(value, 'USD')
NumberUtils.formatNumber(value)
NumberUtils.formatBytes(bytes)
```

### ValidationUtils
Input validation helpers.

```typescript
ValidationUtils.isValidEmail(email)
ValidationUtils.isStrongPassword(password)
ValidationUtils.isValidPhoneNumber(phone)
ValidationUtils.isValidUrl(url)
```

### StringUtils
String manipulation.

```typescript
StringUtils.capitalize(str)
StringUtils.toTitleCase(str)
StringUtils.truncate(str, length)
StringUtils.removeSpecialChars(str)
StringUtils.toSlug(str)
```

## Global Styles

Color scheme:
```typescript
colors = {
  primary: '#3498db',
  secondary: '#2c3e50',
  danger: '#e74c3c',
  success: '#2ecc71',
  warning: '#f39c12',
  background: '#f5f6f7',
  text: '#2c3e50',
  lightText: '#95a5a6',
}
```

Spacing scale:
```typescript
spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
}
```

## Best Practices

### Component Development
- Keep components focused on single responsibility
- Use TypeScript for type safety
- Extract complex logic to utilities/services
- Memoize expensive components
- Use proper prop typing

### State Management
- Keep global state minimal
- Use local state for component-specific data
- Normalize state shape
- Avoid deeply nested objects

### Performance
- Profile regularly with DevTools
- Avoid inline object/array creations in renders
- Use FlatList for large lists
- Optimize images
- Lazy load screens

### Code Quality
- Write tests for critical functionality
- Follow naming conventions
- Keep functions pure
- Handle errors gracefully
- Document public APIs

## Common Tasks

### Adding a Screen
1. Create file in `src/screens/`
2. Add to RootNavigator
3. Update RootStackParamList types
4. Test navigation

### Adding a Service
1. Create file in `src/services/`
2. Export from `src/services/index.ts`
3. Add error handling
4. Write tests

### Adding a Utility
1. Create in appropriate utils section
2. Write TypeScript types
3. Export from `src/utils/index.ts`
4. Add JSDoc comments

## Troubleshooting

### TypeScript Errors
- Run `npm run type-check`
- Check import paths match aliases
- Verify interface definitions

### Navigation Issues
- Ensure screen name matches RootStackParamList
- Check params type matches definition
- Verify screen is registered in navigator

### State Issues
- Use React DevTools extension
- Check Zustand store actions are called
- Verify subscriptions

## Resources

- [React Native Docs](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Zustand](https://github.com/pmndrs/zustand)

---

For questions, check the README or open an issue!
