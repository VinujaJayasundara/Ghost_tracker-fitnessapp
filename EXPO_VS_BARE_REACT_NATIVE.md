# 🚀 Running Ghost-Tracker - Expo Project Setup

## ⚠️ Project Type Detection

Your app.json shows this is an **Expo managed project**, not bare React Native.

### Current Structure:
```json
{
  "expo": {
    "name": "Ghost Tracker",
    "slug": "ghost-tracker",
    ...
  }
}
```

---

## 🎯 Two Options to Run the App

### **Option 1: Expo Go (RECOMMENDED - Fastest) ⚡**

For development and testing with Expo Go on your phone/emulator.

#### Requirements:
- ✅ Node.js installed (you have)
- ✅ npm installed (you have)
- ✅ Expo Go app on your phone or Android emulator

#### Steps:

**1. Install Expo CLI globally (first time only):**
```bash
npm install -g expo-cli
```

**2. Start the Expo dev server:**
```bash
npm start
```

Or with Expo CLI:
```bash
expo start
```

**3. In the terminal, you'll see:**
```
┌────────────────────────────────────────┐
│                                        │
│   Expo Go                              │
│                                        │
│   Android: Press 'a'                  │
│   iOS: Press 'i'                      │
│   Web: Press 'w'                      │
│   Quit: Press 'q'                     │
│                                        │
└────────────────────────────────────────┘
```

**4. Run on Android:**
```
Press 'a' in the terminal
```

Or manually:
```bash
expo start --android
```

**5. Options to test:**
- **Android Emulator**: Press 'a' (requires Android SDK + emulator)
- **Physical Phone**: Scan QR code with Expo Go app
- **Android Device with USB**: adb connection

---

### **Option 2: Eject to Bare React Native (FOR PRODUCTION) 🏗️**

Required for production builds with full native control.

⚠️ **Warning**: This removes Expo and requires full Android SDK setup.

#### Steps:

**1. Install EAS CLI (Expo's build service):**
```bash
npm install -g eas-cli
```

**2. Create Expo account (if needed):**
```bash
eas login
```

**3. Eject from Expo:**
```bash
npx react-native eject
```

Or with Expo:
```bash
expo prebuild --clean
```

**4. This will:**
- Generate full `android/` folder with Gradle
- Generate full `ios/` folder with Xcode project
- Remove Expo configuration

**5. Then run:**
```bash
react-native run-android
```

---

## 🎯 RECOMMENDED: Start with Option 1 (Expo Go)

### Why Expo Go is Best:
✅ No Android SDK installation needed  
✅ Instant reload on code changes  
✅ Same functionality as bare React Native  
✅ Test on real device with QR code  
✅ Perfect for development  

### Step-by-Step (Option 1):

**1. Install Expo CLI:**
```bash
npm install -g expo-cli
```

**2. Start dev server:**
```bash
npm start
```

**3. Run on Android:**
```
Press 'a' in terminal
```

**4. Or on your phone:**
- Download Expo Go from Play Store
- Scan QR code shown in terminal
- App opens in Expo Go

---

## 📱 Testing GPS Tracking with Expo Go

### On Android Emulator:
```bash
# 1. Start emulator first
# Android Studio > AVD Manager > Run emulator

# 2. Start Expo dev server
npm start

# 3. Press 'a' to run on emulator
```

### On Physical Android Phone:
```bash
# 1. Download Expo Go app from Play Store

# 2. Start Expo dev server
npm start

# 3. Scan QR code with your phone

# 4. App opens in Expo Go

# 5. Test GPS:
# - Settings > Apps > Expo Go > Permissions > Location
# - Allow location access
# - Open app and test tracking
```

### On Web (No GPS, but you can test UI):
```bash
npm start
Press 'w' for web
```

---

## 🔧 Troubleshooting

### "npm: command not found"
```bash
# Install Node.js from: https://nodejs.org/
node --version  # Verify installation
npm --version
```

### "expo: command not found"
```bash
npm install -g expo-cli
expo --version
```

### Emulator not detected
```bash
# List available emulators
emulator -list-avds

# Start emulator manually
emulator -avd <emulator_name>

# Or use Android Studio
# Tools > AVD Manager > Run emulator
```

### GPS not working in Expo Go
```bash
# 1. Grant permission in app
Settings > Apps > Expo Go > Permissions > Location > Allow

# 2. Enable mock location (for testing)
Settings > Apps > Expo Go > Allow mock locations

# 3. Use location simulator:
Chrome DevTools > Sensors > Geolocation
```

### Port 8081 already in use
```bash
# Kill process using port 8081
lsof -i :8081
kill -9 <PID>

# Or change port
npm start -- --port 8082
```

---

## 📋 Quick Command Reference

```bash
# Development with Expo
npm install -g expo-cli      # Install (first time)
npm start                     # Start dev server
expo start --android          # Start for Android
expo start --ios              # Start for iOS
expo start --web              # Start for web

# Testing on device
# Scan QR code with Expo Go app on phone

# For production build
npx eas build --platform android    # Build with EAS
npm run android                     # After ejecting to bare RN

# Debugging
npm run lint                  # Check code
npm run type-check            # TypeScript check
npm test                      # Run tests
```

---

## 🎯 What Works Now

With Expo Go, you can:
- ✅ Run the app on your phone
- ✅ Test GPS tracking (with permission)
- ✅ Store data in SQLite
- ✅ Use all services and hooks
- ✅ See real-time updates
- ✅ Test error handling

---

## 📚 Next Steps

**Right Now (Fastest):**
```bash
npm install -g expo-cli
npm start
Press 'a' for Android
```

**For Production:**
```bash
# Later, when ready to deploy:
npx react-native eject
# Then follow ANDROID_IOS_SETUP_COMPLETE.md
```

---

## 🔗 Resources

- Expo Documentation: https://docs.expo.dev/
- React Native: https://reactnative.dev/
- GPS Tracking Guide: See GPS_TRACKING_GUIDE.md
- Platform Setup: See PLATFORM_SETUP_GUIDE.md

---

## ✅ Status

Your Ghost-Tracker fitness app is ready to:
- Run with Expo Go (immediately)
- Be ejected and built as bare React Native (later)
- Test GPS tracking on Android
- Deploy to production

Choose Option 1 for instant development! 🚀
