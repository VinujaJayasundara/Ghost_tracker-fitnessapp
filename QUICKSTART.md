# Quick Start Guide

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm start
```

### 3. Choose Platform
```bash
# For iOS (macOS only)
npm run ios

# For Android
npm run android
```

## Project Structure Overview

```
📁 Ghost Tracker
├── 📁 src/
│   ├── 📁 components/        ← Reusable UI components
│   ├── 📁 screens/           ← Full screens
│   ├── 📁 services/          ← API calls & business logic
│   ├── 📁 models/            ← Data models
│   ├── 📁 context/           ← Global state (Zustand)
│   ├── 📁 database/          ← Database setup
│   ├── 📁 utils/             ← Helper functions
│   ├── 📁 navigation/        ← Navigation config
│   ├── 📁 types/             ← TypeScript types
│   ├── 📁 styles/            ← Global styles
│   └── App.tsx               ← Root component
├── 📄 package.json           ← Dependencies
├── 📄 tsconfig.json          ← TypeScript config
├── 📄 .eslintrc.json         ← Linting rules
├── 📄 jest.config.js         ← Testing config
├── 📄 babel.config.js        ← Code transpilation
└── 📄 README.md              ← Full documentation
```

## Common Commands

```bash
# Development
npm start              # Start dev server
npm run android       # Run on Android device/emulator
npm run ios          # Run on iOS simulator

# Code Quality
npm run type-check   # Check TypeScript errors
npm run lint         # Run ESLint
npm test             # Run tests
npm run test:watch   # Watch mode for tests

# Code Formatting
npm run format       # Format with Prettier (if configured)
```

## First Steps

### 1. Understand the Home Screen
Open [src/screens/HomeScreen.tsx](src/screens/HomeScreen.tsx) to see:
- How to use components (StatCard, Button)
- How to access global state (useFitnessStore)
- How to structure a screen

### 2. Add a New Component
Create a new component in `src/components/`:
```typescript
// src/components/MyComponent.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const MyComponent: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text>My Component</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});
```

Export it from `src/components/index.ts`:
```typescript
export { MyComponent } from './MyComponent';
```

### 3. Create a Service
Create in `src/services/`:
```typescript
// src/services/MyService.ts
class MyService {
  async fetchData() {
    return await apiService.get('/api/endpoint');
  }
}

export const myService = new MyService();
```

### 4. Add a Screen
Create in `src/screens/`:
```typescript
// src/screens/MyScreen.tsx
import React from 'react';
import { useAppNavigation } from '@navigation/types';

export const MyScreen: React.FC = () => {
  const navigation = useAppNavigation();

  return (
    // Your screen JSX
  );
};
```

Add to navigation in [src/navigation/RootNavigator.tsx](src/navigation/RootNavigator.tsx)

## Using Global State

```typescript
import { useFitnessStore } from '@context/FitnessStore';

function MyComponent() {
  // Read state
  const { user, workouts, isLoading } = useFitnessStore();
  
  // Use actions
  const { setUser, addWorkout } = useFitnessStore();

  return (
    // Use state in JSX
  );
}
```

## API Integration

```typescript
import { fitnessService } from '@services/index';

async function fetchWorkouts(userId: string) {
  try {
    const workouts = await fitnessService.getWorkoutSessions(userId);
    // Use workouts
  } catch (error) {
    console.error('Failed to fetch workouts:', error);
  }
}
```

## Data Models

Use model classes for data operations:

```typescript
import { UserModel, WorkoutModel } from '@models/index';

// Create user
const user = UserModel.createUser({
  name: 'John',
  email: 'john@example.com',
  age: 25,
  weight: 75,
  height: 180,
  goal: 'lose',
});

// Calculate stats
const bmi = UserModel.calculateBMI(user.weight, user.height);
const calorieTarget = UserModel.getCalorieTarget(user);

// Create workout
const workout = WorkoutModel.createWorkout({
  userId: user.id,
  type: 'cardio',
  name: 'Morning Run',
  duration: 30,
  caloriesBurned: 350,
  intensity: 'moderate',
});
```

## Utility Functions

```typescript
import { DateUtils, NumberUtils, ValidationUtils, StringUtils } from '@utils/index';

// Date utilities
const formatted = DateUtils.format(new Date(), 'MMM DD, YYYY');
const relative = DateUtils.fromNow(new Date());

// Number utilities  
const rounded = NumberUtils.round(123.456, 2); // 123.46
const currency = NumberUtils.formatCurrency(50, 'USD'); // $50.00

// Validation
const isValid = ValidationUtils.isValidEmail('test@example.com');
const isStrong = ValidationUtils.isStrongPassword('SecurePass123!');

// String utilities
const slug = StringUtils.toSlug('Hello World'); // hello-world
const capitalized = StringUtils.capitalize('hello'); // Hello
```

## Styling

Use the global styles in [src/styles/appStyles.ts](src/styles/appStyles.ts):

```typescript
import { colors, spacing, borderRadius } from '@styles/appStyles';

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  text: {
    color: colors.text,
    fontSize: 16,
  },
});
```

## Testing

Write tests in `__tests__` folders:

```typescript
// src/components/__tests__/StatCard.test.tsx
import { render, screen } from '@testing-library/react-native';
import { StatCard } from '../StatCard';

describe('StatCard', () => {
  it('renders with correct value', () => {
    render(<StatCard title="Test" value={100} />);
    expect(screen.getByText('100')).toBeTruthy();
  });
});
```

Run tests:
```bash
npm test
npm run test:watch
```

## TypeScript Tips

All types are in [src/types/index.ts](src/types/index.ts):

```typescript
import type { User, WorkoutSession, RootStackParamList } from '@types/index';

// Use path aliases for imports
import { StatCard } from '@components/index';
import { useFitnessStore } from '@context/FitnessStore';
import { fitnessService } from '@services/index';
```

## Debugging

### TypeScript Errors
```bash
npm run type-check
```

### ESLint Issues
```bash
npm run lint
```

### React DevTools
1. Install React Native Debugger
2. Connect device/emulator
3. Use DevTools to inspect components and state

## Performance Tips

- Memoize expensive components:
  ```typescript
  export const MyComponent = React.memo(() => {
    // Component code
  });
  ```

- Use FlatList for long lists
- Lazy load screens with React Navigation
- Profile with React Native DevTools

## Next Steps

1. **Read full docs**: Check [README.md](README.md) for comprehensive guide
2. **Explore components**: Look at [src/components/](src/components/) examples
3. **Check models**: Review [src/models/](src/models/) for data patterns
4. **Study services**: Examine [src/services/](src/services/) for API patterns
5. **Test locally**: Run on device and test features
6. **Build features**: Start implementing your fitness tracking features!

## Getting Help

- 📖 [React Native Docs](https://reactnative.dev/)
- 🧭 [React Navigation Docs](https://reactnavigation.org/)
- 📘 [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- 🎯 Check [DOCUMENTATION.md](DOCUMENTATION.md) for detailed reference

## Troubleshooting

**Port 8081 already in use?**
```bash
npm start -- --port 8088
```

**Cache issues?**
```bash
npm start -- --reset-cache
```

**Module not found?**
- Check path alias in tsconfig.json
- Restart dev server
- Clear node_modules: `rm -rf node_modules && npm install`

---

**Happy coding! 🚀**

Questions? Check the docs or open an issue!
