# Passing Data Between Native Android and React Native

## 1. Pass Data FROM Native TO React Native (Initial Props)

### In Native Android Code:

```kotlin
// ReactActivity.kt or Fragment
val initialProps = Bundle().apply {
    putString("userName", "John Doe")
    putInt("userId", 12345)
    putBoolean("isPremium", true)
    putDouble("accountBalance", 1599.99)
    putStringArray("favorites", arrayOf("mountains", "ocean"))
}

val reactRootView = ReactNativeBrownfield.createReactRootView(
    context = this,
    moduleName = "NewBrownfieldApp",
    initialProperties = initialProps  // Pass props here
)

setContentView(reactRootView)
```

### In React Native Code:

```typescript
// App.tsx
interface AppProps {
  userName?: string;
  userId?: number;
  isPremium?: boolean;
  accountBalance?: number;
  favorites?: string[];
}

export default function App(props: AppProps) {
  // Access props directly
  console.log('User:', props.userName);
  console.log('Premium:', props.isPremium);
  
  return (
    <View>
      <Text>Welcome, {props.userName}!</Text>
      {props.isPremium && <Text>⭐ Premium Member</Text>}
    </View>
  );
}
```

## 2. Pass Data FROM React Native TO Native (Native Modules)

You need to create a Native Module to send data back to native.

### Step 1: Create Native Module in Android

**File: `android/reactnativeapp/src/main/java/com/example/reactnativeapp/DataBridgeModule.kt`**

```kotlin
package com.example.reactnativeapp

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.Promise
import android.content.Intent
import androidx.localbroadcastmanager.content.LocalBroadcastManager

class DataBridgeModule(reactContext: ReactApplicationContext) : 
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "DataBridge"
    }

    @ReactMethod
    fun sendDataToNative(data: ReadableMap, promise: Promise) {
        try {
            val intent = Intent("RN_DATA_EVENT").apply {
                putExtra("userName", data.getString("userName"))
                putExtra("selectedItem", data.getString("selectedItem"))
                putExtra("timestamp", data.getDouble("timestamp").toLong())
            }
            
            LocalBroadcastManager.getInstance(reactApplicationContext)
                .sendBroadcast(intent)
            
            promise.resolve("Data sent successfully")
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }

    @ReactMethod
    fun closeScreen(promise: Promise) {
        try {
            currentActivity?.finish()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }
}
```

### Step 2: Create Package for the Module

**File: `android/reactnativeapp/src/main/java/com/example/reactnativeapp/DataBridgePackage.kt`**

```kotlin
package com.example.reactnativeapp

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class DataBridgePackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): 
        List<NativeModule> {
        return listOf(DataBridgeModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): 
        List<ViewManager<*, *>> {
        return emptyList()
    }
}
```

### Step 3: Register the Package

**Update: `android/reactnativeapp/src/main/java/com/example/reactnativeapp/ReactNativeHostManager.kt`**

```kotlin
package com.example.reactnativeapp

import android.app.Application
import com.callstack.reactnativebrownfield.OnJSBundleLoaded
import com.callstack.reactnativebrownfield.ReactNativeBrownfield
import com.facebook.react.PackageList
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative

object ReactNativeHostManager {
    fun initialize(application: Application, onJSBundleLoaded: OnJSBundleLoaded? = null) {
        loadReactNative(application)

        val packageList = PackageList(application).packages
        // Add your custom package
        packageList.add(DataBridgePackage())
        
        ReactNativeBrownfield.initialize(application, packageList, onJSBundleLoaded)
    }
}
```

### Step 4: Create TypeScript Module Definition

**File: `DataBridge.ts`** (in your React Native project root)

```typescript
import { NativeModules } from 'react-native';

interface DataBridgeInterface {
  sendDataToNative(data: {
    userName?: string;
    selectedItem?: string;
    timestamp?: number;
  }): Promise<string>;
  closeScreen(): Promise<boolean>;
}

const { DataBridge } = NativeModules;

export default DataBridge as DataBridgeInterface;
```

### Step 5: Use in React Native

**In `App.tsx`:**

```typescript
import DataBridge from './DataBridge';

export default function App(props: AppProps) {
  const handleItemPress = async (item: ItemData) => {
    try {
      // Send data back to native
      await DataBridge.sendDataToNative({
        userName: props.userName,
        selectedItem: item.title,
        timestamp: Date.now(),
      });
      
      // Optionally close the screen
      await DataBridge.closeScreen();
    } catch (error) {
      console.error('Error sending data:', error);
    }
  };

  return (
    <TouchableOpacity onPress={() => handleItemPress(item)}>
      {/* Your component */}
    </TouchableOpacity>
  );
}
```

### Step 6: Receive Data in Native Activity

**In your `ReactActivity.kt`:**

```kotlin
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import androidx.localbroadcastmanager.content.LocalBroadcastManager

class ReactActivity : AppCompatActivity() {
    
    private val dataReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            val userName = intent?.getStringExtra("userName")
            val selectedItem = intent?.getStringExtra("selectedItem")
            val timestamp = intent?.getLongExtra("timestamp", 0)
            
            // Handle received data
            handleDataFromReactNative(userName, selectedItem, timestamp)
        }
    }
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Register receiver
        LocalBroadcastManager.getInstance(this)
            .registerReceiver(dataReceiver, IntentFilter("RN_DATA_EVENT"))
        
        // Create React Native view with initial props
        val initialProps = Bundle().apply {
            putString("userName", "John Doe")
            putBoolean("isPremium", true)
        }
        
        val reactRootView = ReactNativeBrownfield.createReactRootView(
            context = this,
            moduleName = "NewBrownfieldApp",
            initialProperties = initialProps
        )
        
        setContentView(reactRootView)
    }
    
    override fun onDestroy() {
        super.onDestroy()
        LocalBroadcastManager.getInstance(this).unregisterReceiver(dataReceiver)
    }
    
    private fun handleDataFromReactNative(
        userName: String?, 
        selectedItem: String?, 
        timestamp: Long
    ) {
        // Process data received from React Native
        println("Received from RN: $userName selected $selectedItem at $timestamp")
        
        // Return result to calling activity
        val resultIntent = Intent().apply {
            putExtra("selectedItem", selectedItem)
        }
        setResult(RESULT_OK, resultIntent)
    }
}
```

## 3. Alternative: Using Activity Result (Simpler for One-Way Communication)

### In Native Code (Launch Activity):

```kotlin
// MainActivity.kt
val launcher = registerForActivityResult(
    ActivityResultContracts.StartActivityForResult()
) { result ->
    if (result.resultCode == RESULT_OK) {
        val selectedItem = result.data?.getStringExtra("selectedItem")
        // Handle returned data
    }
}

// Launch React Native with props
val intent = Intent(this, ReactActivity::class.java).apply {
    putExtra("userName", "John Doe")
    putExtra("userId", 12345)
}
launcher.launch(intent)
```

### In React Native Activity:

```kotlin
// ReactActivity.kt
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    
    // Get data from intent
    val userName = intent.getStringExtra("userName")
    val userId = intent.getIntExtra("userId", 0)
    
    val initialProps = Bundle().apply {
        putString("userName", userName)
        putInt("userId", userId)
    }
    
    val reactRootView = ReactNativeBrownfield.createReactRootView(
        context = this,
        moduleName = "NewBrownfieldApp",
        initialProperties = initialProps
    )
    
    setContentView(reactRootView)
}
```

## Summary

| Direction | Method | Use Case |
|-----------|--------|----------|
| Native → RN | Initial Properties | Pass data when opening RN screen |
| RN → Native | Native Modules + BroadcastReceiver | Send data back during interaction |
| RN → Native | Activity Result | Return data when closing RN screen |

## Data Types Supported

**Bundle (Native → RN):**
- `putString()`, `putInt()`, `putBoolean()`, `putDouble()`
- `putStringArray()`, `putIntArray()`, `putBundle()`

**ReadableMap (RN → Native):**
- `getString()`, `getInt()`, `getBoolean()`, `getDouble()`
- `getArray()`, `getMap()`

Remember to rebuild the AAR after making changes to native modules!
