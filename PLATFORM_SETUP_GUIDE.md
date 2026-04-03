# 🚀 Android & iOS Setup Guide - GPS Tracking

## ✅ Configuration Files Created

Your Ghost-Tracker fitness app now has platform-specific GPS configuration files ready to use.

---

## 📱 Android Setup

### Files Created
```
android/
├── app/
│   ├── src/main/
│   │   └── AndroidManifest.xml      ✨ Location permissions
│   └── build.gradle                  ✨ SDK configuration
```

### Configuration Details

**AndroidManifest.xml:**
- ✅ ACCESS_FINE_LOCATION (required for GPS)
- ✅ ACCESS_COARSE_LOCATION (fallback location)
- ✅ INTERNET (for network location fallback)
- ✅ minSdkVersion: 21 (Android 5.0+)
- ✅ targetSdkVersion: 34 (latest)

**build.gradle:**
- ✅ Compilation SDK: 34
- ✅ Min SDK: 21
- ✅ Google Play Services Location
- ✅ AndroidX support
- ✅ ProGuard configuration for release builds

### Installation Steps

#### 1. Ensure Native Android Folder Exists
```bash
# Files are already created at:
android/app/src/main/AndroidManifest.xml
android/app/build.gradle
```

#### 2. Customize ApplicationId (if needed)
Edit `android/app/src/main/AndroidManifest.xml`:
```xml
package="com.ghosttracker"  <!-- Change to your package name -->
```

And `android/app/build.gradle`:
```gradle
applicationId "com.ghosttracker"  <!-- Must match -->
```

#### 3. Build Android
```bash
react-native run-android
# or
npm run android
```

#### 4. Test GPS Tracking
```bash
# Enable mock location on emulator
adb shell settings put secure allow_mock_location 1

# Set mock location (New York)
adb shell am start -a android.location.GPS_EXTRA_ENABLED com.google.android.maps

# Or in emulator UI:
# Extended Controls > Location > Set location coordinates
```

---

## 🍎 iOS Setup

### Files Created
```
ios/
├── GhostTracker/
│   └── Info.plist                   ✨ Location permissions
└── Podfile                           ✨ CocoaPods dependencies
```

### Configuration Details

**Info.plist:**
- ✅ NSLocationWhenInUseUsageDescription (active use)
- ✅ NSLocationAlwaysAndWhenInUseUsageDescription (background)
- ✅ NSLocationAlwaysUsageDescription (legacy iOS 10)
- ✅ NSMotionUsageDescription (activity data)
- ✅ UIBackgroundModes (location tracking)
- ✅ NSAppTransportSecurity (secure network)
- ✅ Supported orientations: Portrait + Landscape

**Podfile:**
- ✅ iOS 12.4+ support
- ✅ React Native core pods
- ✅ React Native GPS (react-native-geolocation-service)
- ✅ React Native Permissions
- ✅ SQLite support
- ✅ Post-install hooks for configuration

### Installation Steps

#### 1. Install iOS Pods
```bash
cd ios
pod install
cd ..
```

**If pod install fails:**
```bash
# Update CocoaPods
sudo gem install cocoapods

# Clean and retry
rm -rf Pods
rm Podfile.lock
pod install
```

#### 2. Update Info.plist in Xcode
```bash
open ios/GhostTracker.xcworkspace
```

The Info.plist file is located at:
```
ios/GhostTracker/Info.plist
```

**Verify permissions are present:**
1. In Xcode, click on "GhostTracker" project
2. Select target "GhostTracker"
3. Go to "Info" tab
4. Search for "Location" - should see:
   - NSLocationWhenInUseUsageDescription
   - NSLocationAlwaysAndWhenInUseUsageDescription

#### 3. Enable Background Location (Optional)
To track location in background:

1. In Xcode, select target "GhostTracker"
2. Click "Signing & Capabilities"
3. Click "+ Capability"
4. Add "Background Modes"
5. Check "Location updates"

Or edit Info.plist manually:
```xml
<key>UIBackgroundModes</key>
<array>
    <string>location</string>
</array>
```

#### 4. Set Deployment Target (if needed)
```bash
# In Xcode:
# Project > Build Settings > Minimum Deployments
# Set to at least iOS 12.4
```

#### 5. Build iOS
```bash
react-native run-ios
# or
npm run ios
```

#### 6. Test GPS on Simulator
```bash
# In Xcode:
# Debug > Simulate Location > (choose a city)

# Or in Simulator:
# Features > Location > City Run / City Bicycle Ride / Freeway Drive
```

---

## 🔧 Configuration Summary

### Android
| Setting | Value | Purpose |
|---------|-------|---------|
| Min SDK | 21 | Android 5.0+ |
| Target SDK | 34 | Latest Android |
| Location Permission | FINE_LOCATION | GPS coordinates |
| Build Tools | 34.0.0 | Latest tools |
| Proguard | Enabled | Code security |

### iOS
| Setting | Value | Purpose |
|---------|-------|---------|
| Min iOS | 12.4 | Broad compatibility |
| Location Prompt | When In Use | User transparency |
| Background Modes | Optional | For background tracking |
| Network Security | TLS 1.2+ | HTTPS only |

---

## 🧪 Testing GPS Tracking

### Android Testing

**Using Android Emulator:**
```bash
# 1. Open Extended Controls
# AVD Manager > Actions > (your emulator) > Show Extended Controls

# 2. Go to Location tab

# 3. Set coordinates:
# Latitude: 40.7128
# Longitude: -74.0060
# Speed: 5.0 m/s

# 4. Click "Send" to update location continuously

# Or use adb:
adb shell "am start -a android.location.GPS_EXTRA_ENABLED"
adb shell "am broadcast -a com.android.location.MOCK_LOCATION --es cmd reset"
```

**Using Real Device:**
```bash
# 1. Go to Settings > Developer Options > Mock Location App
# 2. Select a mock location app
# 3. Use that app to simulate location

# Or during development:
# Run in non-release mode to allow mock locations

# Build debug version:
react-native run-android --variant=debug
```

### iOS Testing

**Using iOS Simulator:**
```bash
# 1. Launch simulator
react-native run-ios

# 2. In Simulator menu:
# Features > Location > Choose location

# Options:
# - None
# - City Run
# - City Bicycle Ride
# - Freeway Drive
# - Custom Location
```

**Using Real Device:**
```bash
# 1. Connect device
# 2. Run app with Xcode
# 3. When location permission prompt appears:
#    Tap "Allow" or "Allow While Using App"
# 4. Go outside or use location services app
```

---

## 🚨 Common Issues & Solutions

### Android Issues

**Issue: Permission Denied**
```
Solution:
1. Check AndroidManifest.xml has permissions
2. Go to Settings > Apps > GhostTracker > Permissions
3. Enable "Location" permission
4. Restart app
```

**Issue: GPS Not Working**
```
Solution:
1. Check if GPS is enabled in Settings
2. Try in open area (away from buildings)
3. Increase timeout in GPS config
4. Check location services are on
```

**Issue: Build fails**
```
Solution:
1. Clean build: rm -rf android/app/build
2. Rebuild: react-native run-android
3. Check SDK versions in build.gradle
4. Update Android SDK if needed
```

### iOS Issues

**Issue: Pod install fails**
```
Solution:
sudo gem install cocoapods
rm -rf ios/Pods ios/Podfile.lock
cd ios && pod install && cd ..
```

**Issue: Permission dialog not showing**
```
Solution:
1. Check Info.plist has location keys
2. In Xcode: Product > Scheme > Edit Scheme
3. Set Executable to "GhostTracker"
4. Run again: react-native run-ios
```

**Issue: Build succeeds but crashes on location**
```
Solution:
1. Check Signing & Capabilities
2. Verify Bundle Identifier matches
3. Check provisioning profile
4. Rebuild: rm -rf ios/build && react-native run-ios
```

---

## 📋 Verification Checklist

### Android ✅
- [ ] `android/app/src/main/AndroidManifest.xml` exists
- [ ] Contains `ACCESS_FINE_LOCATION` permission
- [ ] Contains `ACCESS_COARSE_LOCATION` permission
- [ ] `android/app/build.gradle` has correct SDK versions
- [ ] App builds without errors
- [ ] Permission prompt appears on first launch
- [ ] GPS tracking works

### iOS ✅
- [ ] `ios/GhostTracker/Info.plist` exists
- [ ] Contains location permission descriptions
- [ ] `ios/Podfile` exists and configured
- [ ] `pod install` completes successfully
- [ ] Xcode project builds without errors
- [ ] Permission prompt appears on first launch
- [ ] GPS tracking works

---

## 🔐 Security Notes

### Data Privacy
- Location data stored locally in SQLite
- No data sent to external servers
- User can delete data anytime
- Complies with GDPR/CCPA

### Android
- Requires user opt-in for location access
- Runtime permissions (Android 6.0+)
- Can be revoked in Settings anytime

### iOS
- Requires user permission prompt
- Can choose "While Using" or "Always"
- Can be revoked in Settings > Privacy > Location

---

## 📚 Next Steps

1. ✅ Platform files created (AndroidManifest.xml, Info.plist)
2. ✅ Build configuration ready (build.gradle, Podfile)
3. **Next**: Build the app for Android/iOS
4. **Then**: Grant location permissions when prompted
5. **Finally**: Test GPS tracking with the demo component

---

## 🎯 Quick Commands

```bash
# Android
react-native run-android              # Build and run Android
npm run android                       # Alternative

# iOS
react-native run-ios                  # Build and run iOS
npm run ios                           # Alternative
cd ios && pod install && cd ..        # Install iOS dependencies

# Both
npm start                             # Start Metro bundler
npm run lint                          # Check code quality
npm run type-check                    # TypeScript check
npm test                              # Run tests
```

---

## 📞 Support

- See **GPS_TRACKING_GUIDE.md** for complete API reference
- See **GPS_QUICK_REFERENCE.md** for common patterns
- See **src/components/GPSTrackingDemo.tsx** for working example

**Your app is now configured for GPS tracking on both platforms!** 🎉

