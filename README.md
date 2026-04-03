# Ghost Tracker - Fitness Tracking App

A modern, production-ready React Native fitness tracking application built with TypeScript and Expo. Track your fitness goals with GPS-enabled workouts and real-time statistics.

## 🚀 Features

- **Fitness Tracking**: Track distance, duration, and pace for your workouts
- **GPS Integration**: Real-time GPS tracking for outdoor activities
- **Statistics Dashboard**: View total distance, sessions, and best pace
- **Clean Architecture**: Modular structure with separated concerns
- **TypeScript**: Full type safety across the codebase
- **Cross-Platform**: Works on iOS, Android, and Web
- **React Navigation**: Robust navigation setup
- **State Management**: Zustand for global state
- **SQLite Database**: Mobile-optimized local database
- **Web Support**: Demo mode on web with mock data
- **Responsive UI**: Beautifully designed components

## 📁 Project Structure

```
src/
├── components/              # Reusable UI components
│   ├── Button.tsx
│   ├── StatCard.tsx
│   ├── GPSTrackingDemo.tsx
│   ├── LoadingSpinner.tsx
│   └── index.ts
├── screens/                # Screen components
│   ├── HomeScreen.tsx      # Main dashboard
│   ├── TrackingScreen.tsx  # GPS tracking
│   └── index.ts
├── services/               # Business logic & API calls
│   ├── GPSTrackingService.ts
│   ├── FitnessService.ts
│   ├── StorageService.ts
│   ├── TelemetryService.ts
│   ├── UserService.ts
│   ├── ApiService.ts
│   └── index.ts
├── database/               # SQLite database setup
│   ├── SQLiteDatabase.ts
│   ├── schema.ts
│   ├── queries.ts
│   ├── hooks.ts
│   ├── init.ts
│   └── index.ts
├── models/                 # Data models
│   ├── User.ts
│   ├── Workout.ts
│   └── index.ts
├── hooks/                  # Custom React hooks
│   ├── useGPSTracking.ts
│   └── index.ts
├── context/                # Global state (Zustand)
│   └── FitnessStore.ts
├── navigation/             # Navigation setup
│   ├── RootNavigator.tsx
│   ├── types.ts
│   └── index.ts
├── types/                  # TypeScript definitions
│   ├── index.ts
│   └── sqlite.d.ts
├── utils/                  # Utility functions
│   ├── gpsUtils.ts
│   ├── performanceUtils.ts
│   └── index.ts
├── styles/                 # Global styles
│   └── appStyles.ts
└── App.tsx                 # Root component
```

## 📦 Dependencies

### Core
- `expo@54` - Managed React Native framework
- `react@18` - UI library
- `react-native` - Mobile framework
- `@react-navigation/native` - Navigation framework
- `@react-navigation/stack` - Stack navigation
- `react-native-screens` - Native navigation containers
- `react-native-gesture-handler` - Gesture handling
- `react-native-safe-area-context` - Safe area handling

### Database & Storage
- `react-native-sqlite-storage` - SQLite database
- `@react-native-async-storage/async-storage` - Local storage

### GPS & Tracking
- `react-native-geolocation-service` - GPS tracking
- `react-native-permissions` - Permission handling
- `react-native-reanimated` - Smooth animations
- `react-native-worklets` - Background tasks

### State & Utilities
- `zustand` - Lightweight state management
- `axios` - HTTP client
- `dayjs` - Date manipulation

### Development
- `typescript` - Static typing
- `jest` - Testing framework
- `@testing-library/react-native` - React Native testing
- `eslint` - Code linting
- `prettier` - Code formatting

## 🛠️ Installation & Setup

### Prerequisites
- **Node.js** 16+
- **npm** or **yarn**
- **Expo Go** app on iOS/Android (for quick testing)
- **Xcode** (optional, for iOS native build)
- **Android Studio** (optional, for Android native build)

### Quick Start (Recommended)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start Expo dev server**
   ```bash
   npm start
   ```

3. **Run on your device/platform:**
   - **iPhone (Recommended):** Scan QR code with iPhone Camera or Expo Go app
   - **Web Browser:** Press `w` in terminal or visit `http://localhost:8081`
   - **Android Emulator:** Press `a` in terminal (requires Android Studio)

### Platform-Specific Setup

#### iOS (iPhone)
The easiest way is using **Expo Go**:
```bash
npm start
# Scan QR code with iPhone Camera app or Expo Go
```

For native iOS build (advanced):
```bash
npm run ios
```

#### Android
Using **Expo Go**:
```bash
npm start
# Press 'a' in terminal or scan QR code
```

For native Android build (advanced):
```bash
npm run android
```

#### Web
```bash
npm start
# Press 'w' in terminal or visit http://localhost:8081
```
**Note:** GPS features show demo data on web due to browser limitations.

## 📱 Running the App

### Development Commands
```bash
npm start              # Start Expo dev server
npm run ios           # Run on iOS simulator (macOS only)
npm run android       # Run on Android emulator
npm start -- --clear  # Clear cache and rebuild

# Code Quality
npm run type-check    # Check TypeScript errors
npm run lint          # Run ESLint
npm test              # Run unit tests
npm run test:watch    # Watch mode for tests
```

### Terminal Controls (during `npm start`)
- **'a'** - Open Android emulator
- **'i'** - Open iOS simulator (macOS only)
- **'w'** - Open web browser
- **'r'** - Reload app
- **'j'** - Open debugger
- **'s'** - Switch to development build
- **'m'** - Toggle menu
- **'?'** - Show all commands

## 🏗️ Architecture

### Database Layer
- **SQLiteDatabase**: Singleton class managing SQLite connection
- **Schemas**: Type-safe table definitions
- **Queries**: CRUD operations for User, Workout, and Telemetry data
- **Hooks**: React hooks for database queries (`useRunSession`, `useUserProfile`)

### Services Layer
- **GPSTrackingService**: Handles location tracking
- **FitnessService**: Calculates fitness metrics
- **StorageService**: Local data persistence
- **UserService**: User management
- **ApiService**: External API calls

### State Management
- **Zustand Store**: Global fitness state
- **Context Hooks**: Component-level state
- **React Hooks**: Local component state

### Navigation
- **Stack Navigator**: Screen stack management
- **Type-safe Routes**: TypeScript-powered navigation

## 🎯 Usage

### Start a Workout
```typescript
import { useGPSTracking } from '@hooks/useGPSTracking';

const { startTracking, stopTracking, location } = useGPSTracking();

// Start tracking
await startTracking();

// Stop tracking
const workout = await stopTracking();
```

### View Statistics
The home screen automatically displays:
- Total distance (km)
- Number of completed sessions
- Total workout time (hours)
- Best personal pace (min/km)

### Add a New Screen
1. Create in `src/screens/NewScreen.tsx`
2. Add to `src/navigation/RootNavigator.tsx`
3. Update types in `src/navigation/types.ts`

## 🔐 Permissions

The app requires the following permissions:
- **Location**: For GPS tracking
- **Storage**: For database and cache (handled by Expo)
- **Health Data** (iOS): Optional, for health integration

iOS: Permissions are requested at runtime
Android: Permissions are requested at install and runtime
import { View, Text } from 'react-native';

export const NewScreen: React.FC = () => {
  return (
    <View>
      <Text>New Screen</Text>
    </View>
  );
};
```

## 🧩 Adding New Components

1. Create component in `src/components/`
2. Export from `src/components/index.ts`

Example:
```typescript
// src/components/MyComponent.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface MyComponentProps {
  title: string;
}

export const MyComponent: React.FC<MyComponentProps> = ({ title }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 18, fontWeight: '600' },
});
```

## 📡 Working with Services

### API Service
```typescript
import { apiService } from '@services/index';

// GET request
const data = await apiService.get<UserType>('/api/users/123');

// POST request
const result = await apiService.post<ResponseType>('/api/endpoint', payload);
```

### Fitness Service
```typescript
import { fitnessService } from '@services/index';

const workouts = await fitnessService.getWorkoutSessions(userId);
const goal = await fitnessService.createFitnessGoal(userId, goalData);
```

### Storage Service
```typescript
import { storageService } from '@services/index';

await storageService.setItem('key', data);
const value = await storageService.getItem<Type>('key');
```

## 🗂️ State Management with Zustand

```typescript
import { useFitnessStore } from '@context/FitnessStore';

function MyComponent() {
  const { user, workouts, addWorkout } = useFitnessStore();

  return (
    // Use state and actions
  );
}
```

## 🔧 Available Scripts

```bash
# Development
npm start              # Start dev server
npm run android       # Run on Android
npm run ios          # Run on iOS

# Building
npm run type-check   # TypeScript check
npm run lint         # ESLint check

# Testing
npm test             # Run tests
npm run test:watch   # Watch mode
```

## 📝 Type Safety

All TypeScript types are centralized in `src/types/index.ts`. Ensure all components and functions are properly typed for compile-time safety.

## 🎨 Styling

- Use StyleSheet API for component styles
- Global styles available in `src/styles/appStyles.ts`
- Follow the color, typography, and spacing standards

## 🚀 Performance Tips

- Memoize expensive components with `React.memo()`
- Use `FlatList` for large lists instead of `ScrollView`
- Lazy load screens with React Navigation
- Optimize images with appropriate sizes
- Profile with React Native DevTools

## 📚 File Organization Best Practices

- **One component per file** in components/
- **Keep services focused** on single responsibility
- **Group related types** in types/index.ts
- **Use index.ts for exports** to simplify imports
- **Document public APIs** with JSDoc comments

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm test -- --coverage
```

## 📱 Device-Specific Considerations

### iOS
- Use SafeAreaView for safe area handling
- Test on different notch styles
- Use native modules via CocoaPods

### Android
- Test on various screen sizes
- Handle system back button
- Test with different Android versions

## 🔐 Security Best Practices

- Store sensitive data encrypted in secure storage (not shown in template)
- Never commit API keys/passwords
- Use environment variables for configuration
- Validate user input on both client and server
- Use HTTPS for all API calls

## 🚢 Deployment

### iOS
```bash
cd ios
xcodebuild -workspace GhostTracker.xcworkspace -scheme GhostTracker -configuration Release
```

### Android
```bash
cd android
./gradlew assembleRelease
```

## 📖 Additional Resources

- [React Native Docs](https://reactnative.dev)
- [React Navigation Docs](https://reactnavigation.org)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Zustand Docs](https://github.com/pmndrs/zustand)

## 📄 License

MIT

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

---

**Happy coding! 🎉**
