// Android Configuration Guide for GPS Tracking

// FILE: android/app/src/main/AndroidManifest.xml
// Add these permissions inside the <manifest> tag

// Location permissions (add after <manifest> opening tag)
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

// Optional: For background tracking (if needed)
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />

// Optional: For high precision location
<uses-permission android:name="android.permission.BODY_SENSORS" />

// Example structure:
/*
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.ghosttracker">

    <!-- Location Permissions -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

    <!-- Network for fallback -->
    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:label="@string/app_name"
        android:icon="@mipmap/ic_launcher"
        android:allowBackup="false">
        ...
    </application>
</manifest>
*/

// If using Gradle (android/app/build.gradle), ensure minSdkVersion is at least 16:
// minSdkVersion = 21  // For better location provider support
// targetSdkVersion = 33+  // For latest features

// Runtime Permissions (Android 6.0+)
// The app handles this automatically via react-native-permissions
// Make sure your app's MainActivity extends ReactActivity

// Test Location Permission:
// adb shell am start -a android.location.GPS_EXTRA_ENABLED
// adb shell am start -n com.settings/com.android.settings.Settings.LocationSettingsActivity
