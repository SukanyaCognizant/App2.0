# AAR Integration Guide for Native Android App

## Overview
This guide explains how to integrate the generated `reactnativeapp-release.aar` into your existing native Android application.

## Generated AAR Location
```
android/reactnativeapp/build/outputs/aar/reactnativeapp-release.aar
```

## Integration Steps

### 1. Copy AAR to Your Native Android Project

Copy the AAR file to your native Android project's `libs` folder:

```bash
# If your native project is at ~/MyNativeApp
mkdir -p ~/MyNativeApp/app/libs
cp android/reactnativeapp/build/outputs/aar/reactnativeapp-release.aar ~/MyNativeApp/app/libs/
```

### 2. Update `settings.gradle.kts` (or `settings.gradle`)

Add the local Maven repository to your native app's `settings.gradle.kts`:

```kotlin
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url = uri("$rootDir/libs") }  // Add this line for local AAR
    }
}
```

### 3. Update App-Level `build.gradle.kts` (or `build.gradle`)

Add the following to your app's `build.gradle.kts`:

```kotlin
android {
    // ... existing config
    
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    
    kotlinOptions {
        jvmTarget = "17"
    }
    
    packagingOptions {
        pickFirst("lib/x86/libc++_shared.so")
        pickFirst("lib/x86_64/libc++_shared.so")
        pickFirst("lib/armeabi-v7a/libc++_shared.so")
        pickFirst("lib/arm64-v8a/libc++_shared.so")
    }
}

dependencies {
    // Add the AAR file
    implementation(files("libs/reactnativeapp-release.aar"))
    
    // React Native dependencies (if not already included)
    implementation("com.facebook.react:react-android:0.81.1")
    implementation("com.facebook.react:hermes-android:0.81.1")
    
    // Required Android dependencies
    implementation("androidx.core:core-ktx:1.17.0")
    implementation("androidx.appcompat:appcompat:1.7.1")
    
    // ... your other dependencies
}
```

### 4. Create/Update Your Application Class ⚠️ CRITICAL STEP

**This is the most important step!** You MUST create/update your `Application` class to initialize React Native before using any React Native components, otherwise you'll get `UninitializedPropertyAccessException`.

**File: `app/src/main/java/com/yourapp/MainApplication.kt`**

```kotlin
package com.yourapp

import android.app.Application
import com.example.reactnativeapp.ReactNativeHostManager

class MainApplication : Application() {
    
    override fun onCreate() {
        super.onCreate()
        
        // CRITICAL: Initialize React Native BEFORE using any RN components
        ReactNativeHostManager.initialize(
            application = this,
            onJSBundleLoaded = {
                // Optional: Callback when JS bundle is loaded
                // You can perform actions here after React Native is ready
            }
        )
    }
}
```

**Important Notes:**
- This MUST be called in `Application.onCreate()` before any Activity tries to use React Native
- The initialization is asynchronous, but you can use React Native components immediately after calling `initialize()`
- If you forget this step, you'll get: `kotlin.UninitializedPropertyAccessException: lateinit property instance has not been initialized`

### 5. Update AndroidManifest.xml ⚠️ CRITICAL

**You MUST register your Application class in the manifest**, otherwise `onCreate()` won't be called and React Native won't be initialized:

Ensure your `AndroidManifest.xml` references the Application class and has required permissions:

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    
    <!-- Required permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    
    <application
        android:name=".MainApplication"  <!-- CRITICAL: This must match your Application class -->
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:usesCleartextTraffic="true"  <!-- Required for Metro in development -->
        android:theme="@style/AppTheme">
        
        <!-- Your activities -->
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
        
        <!-- Add this for dev menu in debug builds -->
        <activity 
            android:name="com.facebook.react.devsupport.DevSettingsActivity"
            android:exported="false" />
    </application>
</manifest>
```

### 6. Display React Native View in an Activity

Create an activity to host your React Native component:

**File: `app/src/main/java/com/yourapp/ReactActivity.kt`**

```kotlin
package com.yourapp

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import com.callstack.reactnativebrownfield.ReactNativeBrownfield

class ReactActivity : AppCompatActivity() {
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Create React Native view
        val reactRootView = ReactNativeBrownfield.createReactRootView(
            context = this,
            moduleName = "NewBrownfieldApp", // MUST match AppRegistry.registerComponent name in index.js
            initialProperties = null // Optional: pass data to React Native
        )
        
        setContentView(reactRootView)
    }
    
    override fun onBackPressed() {
        // Handle back button with React Native's back handler
        if (!ReactNativeBrownfield.onBackPress(this)) {
            super.onBackPressed()
        }
    }
}
```

### 7. Launch React Native from Your Main Activity

In your existing activity, you can launch the React Native screen:

```kotlin
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        
        findViewById<Button>(R.id.openReactButton).setOnClickListener {
            startActivity(Intent(this, ReactActivity::class.java))
        }
    }
}
```

### 8. Start Metro Bundler

For development, you need to run the Metro bundler to serve your JavaScript code:

```bash
# In your React Native project directory
npm start
# or
npx react-native start
```

The native app will connect to Metro at `localhost:8081` to load the JavaScript bundle.

### 9. Production Build

For production, you'll need to bundle the JavaScript and assets into the AAR or APK:

```bash
# Generate production bundle
npx react-native bundle \
  --platform android \
  --dev false \
  --entry-file index.js \
  --bundle-output android/reactnativeapp/src/main/assets/index.android.bundle \
  --assets-dest android/reactnativeapp/src/main/res

# Then rebuild the AAR
npx rock package:aar --variant Release --module-name reactnativeapp
```

## Troubleshooting

### Common Issues

1. **`UninitializedPropertyAccessException: lateinit property instance has not been initialized`**
   - **Cause**: `ReactNativeHostManager.initialize()` was not called before using React Native
   - **Solution**: 
     - Create `MainApplication.kt` class extending `Application`
     - Call `ReactNativeHostManager.initialize(this)` in `onCreate()`
     - Add `android:name=".MainApplication"` to `<application>` tag in `AndroidManifest.xml`

2. **Build errors about duplicate files**: Add `pickFirst` rules in `packagingOptions`

3. **Cannot connect to Metro**: Ensure Metro is running and device/emulator can reach `localhost:8081`

4. **Red screen errors**: Check Logcat for detailed error messages

5. **Missing dependencies**: Ensure all React Native dependencies are included in your app's `build.gradle`

6. **Wrong module name error**: Ensure `moduleName` in `createReactRootView()` matches the name in `AppRegistry.registerComponent()` in your `index.js` (in this case: `"NewBrownfieldApp"`)

### Verify Integration

To verify the integration is working:
1. Metro bundler is running
2. App launches without crashes
3. React Native screen loads and displays your component

## Additional Resources

- React Native Brownfield: https://github.com/callstack/react-native-brownfield
- React Native Documentation: https://reactnative.dev/docs/integration-with-existing-apps
