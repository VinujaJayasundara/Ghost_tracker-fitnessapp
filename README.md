# Ghost Tracker - Fitness Tracking App

A modern, production-ready React Native fitness tracking application built with TypeScript.

## 🚀 Features

- **Clean Architecture**: Modular structure with separated concerns
- **TypeScript**: Full type safety across the codebase
- **React Navigation**: Robust navigation setup
- **State Management**: Zustand for global state
- **Services Layer**: API, storage, and fitness services
- **Type-Safe Database**: Structured database layer
- **Utility Functions**: Comprehensive utility helpers
- **Production-Ready Components**: Reusable UI components

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.tsx
│   ├── StatCard.tsx
│   ├── LoadingSpinner.tsx
│   └── index.ts
├── screens/            # Screen components
│   ├── HomeScreen.tsx
│   └── index.ts
├── services/           # Business logic & API calls
│   ├── ApiService.ts
│   ├── StorageService.ts
│   ├── FitnessService.ts
│   └── index.ts
├── database/           # Database configuration
│   └── index.ts
├── models/            # Data models with methods
│   ├── User.ts
│   ├── Workout.ts
│   └── index.ts
├── utils/             # Utility functions
│   └── index.ts (DateUtils, NumberUtils, ValidationUtils, StringUtils)
├── context/           # State management (Zustand store)
│   └── FitnessStore.ts
├── navigation/        # Navigation setup
│   ├── RootNavigator.tsx
│   ├── types.ts
│   └── index.ts
├── types/             # TypeScript type definitions
│   └── index.ts
├── styles/            # Global styles
│   └── appStyles.ts
└── App.tsx           # Root component

```

## 📦 Dependencies

### Core
- `react` - JavaScript library for UI
- `react-native` - Mobile framework
- `@react-navigation/native` - Navigation framework
- `@react-navigation/native-stack` - Stack navigation
- `react-native-screens` - Native navigation containers
- `react-native-gesture-handler` - Gesture handling
- `react-native-safe-area-context` - Safe area handling

### State & Storage
- `zustand` - Lightweight state management
- `axios` - HTTP client
- AsyncStorage (built-in RN)

### Utilities
- `typescript` - Static typing
- `dayjs` - Date manipulation
- `jest` - Testing framework
- `@testing-library/react-native` - React Native testing

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 16+
- npm or yarn
- React Native CLI

### Steps

1. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

2. **Setup for iOS (macOS only)**
   ```bash
   cd ios
   pod install
   cd ..
   npx react-native run-ios
   ```

3. **Setup for Android**
   ```bash
   npx react-native run-android
   ```

4. **Start development server**
   ```bash
   npm start
   ```

## 🏗️ Adding New Screens

1. Create screen file in `src/screens/`
2. Add to navigation in `src/navigation/RootNavigator.tsx`
3. Update types in `src/types/index.ts`

Example:
```typescript
// src/screens/NewScreen.tsx
import React from 'react';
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
