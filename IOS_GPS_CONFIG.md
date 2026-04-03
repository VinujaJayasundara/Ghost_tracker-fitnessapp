// iOS Configuration Guide for GPS Tracking

// FILE: ios/GhostTracker/Info.plist
// Add these keys inside the root <dict> tag

// Location permission descriptions (REQUIRED for iOS 11+)
<key>NSLocationWhenInUseUsageDescription</key>
<string>Ghost Tracker needs your location to track your workout when you're using the app.</string>

<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>Ghost Tracker needs your location to track your workout even when the app is in the background.</string>

// Optional: For background location updates
<key>NSLocationAlwaysUsageDescription</key>
<string>Ghost Tracker needs your location to track your workout in the background.</string>

// Optional: Bluetooth for additional sensors
<key>NSBluetoothPeripheralUsageDescription</key>
<string>Ghost Tracker uses Bluetooth to connect to fitness devices.</string>

// Example Info.plist structure:
/*
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>NSLocationWhenInUseUsageDescription</key>
    <string>Ghost Tracker needs your location to track your workout when you're using the app.</string>
    
    <key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
    <string>Ghost Tracker needs your location to track your workout.</string>
    
    <!-- Rest of configuration... -->
</dict>
</plist>
*/

// iOS Background Modes (for continuous tracking)
// In Xcode:
// 1. Select your project > Targets > Your App
// 2. Go to "Signing & Capabilities"
// 3. Click "+ Capability"
// 4. Add "Background Modes"
// 5. Check "Location updates"

// Or manually in Info.plist:
<key>UIBackgroundModes</key>
<array>
    <string>location</string>
</array>

// CocoaPods Configuration
// FILE: ios/Podfile
// Ensure your Podfile includes:
/*
target 'GhostTracker' do
  pod 'react-native-geolocation-service', :path => '../node_modules/react-native-geolocation-service'
  
  # ... other pods
end
*/

// After updating Podfile:
// cd ios && pod install && cd ..

// Privacy Manifest (iOS 17+)
// Add PrivacyInfo.xcprivacy to your app bundle with:
<key>NSPrivacyTracking</key>
<true/>
<key>NSPrivacyTrackingDomains</key>
<array>
    <string>ghost-tracker.example.com</string>
</array>

// Required Reason Codes (iOS 17+):
<key>NSLocationUsageDescription</key>
<string>Required for fitness tracking</string>

// Testing Location on iOS Simulator
// 1. Xcode > Features > Location > Custom Location
// 2. Or use: xcrun simctl location booted lat lon (velocity)

// For continuous testing:
// xcrun simctl location booted set 40.7128 -74.0060  // NYC coordinates
// xcrun simctl location booted start  // Start location updates

// Device Testing:
// Settings > Privacy > Location Services > GhostTracker > While Using
