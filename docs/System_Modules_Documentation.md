# Go-Savv System Modules Documentation

Welcome to the Go-Savv module documentation! This guide is designed to help you, as a beginner in Android and React Native development, understand the core building blocks (modules) of the application. 

Based on the system design, the application is divided into 7 key modules. Below is a comprehensive analysis of whether each module is currently implemented in the codebase, where to find it, and how it interacts with the rest of the application.

---

## 1. Transaction Detection Module
**Goal:** Captures SMS and notification data in real time to detect when you spend money.

* **Status:** **Partially Available (Frontend mapped, Backend missing)**
* **Location:** `services/NativeTransactions.ts`
* **How it works:** 
  The app listens for spending events using a React Native component called an `NativeEventEmitter`. In `NativeTransactions.ts`, the `TransactionService` subscribes to an event named `onTransactionDetected`.
  
  **Technical Detail:** Because you are building a React Native application using Expo, it relies on bridging Javascript to Native Android (Java/Kotlin) code. The current codebase has the JavaScript side ready to receive data (`NativeModules.TransactionModule`), but since this is an Expo project without custom native folders, the actual Android side (the part that reads the SMS) is not integrated yet.
  
* **Interaction:** When a transaction is detected (mocked or real), it triggers a callback in `AppContext.tsx` (the central state manager), which automatically adds the transaction to the user's list.

## 2. Parser Module
**Goal:** Extracts the purchase amount, merchant name, and transaction details from raw SMS texts.

* **Status:** **Delegated to Native Layer / Not explicitly in JS**
* **Location:** Expected to be in Android Native Code
* **How it works:** 
  In the current code, the parser does not exist in the JavaScript/TypeScript frontend. Instead, the `NativeTransactions.ts` file expects to receive an already-parsed object directly from the native side. 
  It expects an object structured like this: `{"amount": 100, "merchant": "Starbucks", "type": "DEBIT", "timestamp": 12345678}`. 
  
  **Technical Detail:** This means the Regex (Pattern matching) extraction logic must be written in Java or Kotlin inside the hypothetical Android `TransactionModule` before it gets passed to the React Native UI layer.

## 3. Analyzer Module
**Goal:** Calculates daily spending and spending ratios.

* **Status:** **Available**
* **Location:** `context/AppContext.tsx`
* **How it works:** 
  Every time a new transaction comes in or the app is loaded, the context recalculates the `dailySpend`. It filters all transactions to find ones matching today's date (`todayKey`) and sums up their amounts.
  
  **Interaction:** It compares the `dailySpend` against the user's `dailyGoal` to create a ratio. This ratio is then passed directly to the **Avatar Engine** to determine how your pet feels.

## 4. Avatar Engine
**Goal:** Determines the pet avatar's state, mood, energy, and environment based on spending habits.

* **Status:** **Available and Highly Active**
* **Location:** `context/AppContext.tsx` (Logic) & `components/AnimalAvatar.tsx` (UI representation)
* **How it works:** 
  This engine uses the ratio calculated by the Analyzer Module. In `AppContext.tsx`, a function called `computeAvatar` is used.
  
  **Technical Detail:** 
  - **State:** If the spending ratio is <= 50%, the state is `EXCELLENT`. If it goes above 120%, the state is `CRITICAL`.
  - **Mood:** Matches the state. `EXCELLENT` = `HAPPY`, `CRITICAL` = `EXHAUSTED`.
  - **Environment:** Matches state. `EXCELLENT` = `park`, `CRITICAL` = `storm`.
  - **Energy:** A mathematical conversion: `100 - (ratio * 100)`. If you spend 0, energy is 100. If you spend your whole goal, energy is 0.

## 5. Widget Module
**Goal:** Displays the avatar and spending information directly on the Android home screen.

* **Status:** **Not Available**
* **Location:** N/A
* **How it works:** 
  Currently, there is no widget code in the project. In Android development, home screen widgets are created using `AppWidgetProvider` in Java/Kotlin or Jetpack Glance. 
  
  **Technical Detail:** To add this to an Expo React Native app, you will need to eject the app or create a custom "Expo Config Plugin" that injects Android XML widget configuration and a native widget class into the generated Android files.

## 6. Storage Module
**Goal:** Stores transactions, daily goals, and avatar state locally on the device so data persists.

* **Status:** **Available**
* **Location:** `context/AppContext.tsx`
* **How it works:** 
  The app uses `@react-native-async-storage/async-storage`. This is a simple, unencrypted, asynchronous, persistent, key-value storage system.
  
  **Technical Detail:** We define keys like `@gosav_transactions` and `@gosav_goal`. Whenever a transaction is added or deleted (`addTransaction()`), the code dynamically updates the UI array and simultaneously writes the JSON stringified data to AsyncStorage. When the app boots up (`loadData()`), it fetches these JSON strings and parses them back into application state.

## 7. Backend Sync Module (Optional)
**Goal:** Handles cloud storage and online analytics.

* **Status:** **Not Available**
* **Location:** N/A
* **How it works:** 
  As marked "Optional", this module is currently not implemented. The application is entirely localized. If implemented later, this would likely involve using an SDK like Firebase or Supabase to sync the `AsyncStorage` data up to a cloud database.

---

### Summary of How They Work Together (The Data Flow):
1. The **Transaction Detection Module** (when fully built in Android) gets an SMS.
2. The Android **Parser Module** extracts the data and sends it over the bridge to React Native.
3. The JavaScript listens to this via `TransactionService.subscribe` and pushes it into the **Storage Module** (AsyncStorage).
4. The **Analyzer Module** sees the new data, calculates your total `dailySpend`, and compares it to your `dailyGoal`.
5. The **Avatar Engine** takes that ratio, adjusts the animal's mood (e.g., from `HAPPY` to `STRESSED`), and the screen dynamically re-renders to show the new environment.
