# 🥬 Fridgey – Fridge & Pantry Tracker

<p align="center">
  <img src="assets/images/icon.png" alt="Fridgey logo" width="140">
</p>

Fridgey is an Android mobile app that helps you keep track of the food in your fridge and pantry, so nothing goes to waste. Add items with an expiry date, see what needs to be used first, and get a reminder notification before it expires. You can even scan a product's barcode to fill in the details automatically.

> Final coursework project for **ITS 2127 – Advanced Mobile Developer**, Graduate Diploma in Software Engineering.
> Built with **React Native (Expo)** and **Firebase**.

## 📲 Download the APK

The ready-to-install Android APK is available on the **[Releases page](https://github.com/yasadidias/fridgey/releases/tag/v1.0.0)**.

**Direct download:** [fridgey.apk](https://github.com/yasadidias/fridgey/releases/download/v1.0.0/fridgey.apk) (about 123 MB)

1. Open the latest release on your Android phone and download `fridgey.apk`.
2. If Android asks, allow your browser to *install unknown apps*.
3. If Google Play Protect shows a warning, choose **More details → Install anyway** (the app is not published on the Play Store).
4. Open **Fridgey**, create an account and start adding items.

## ✨ Features

**Authentication**
- Register, log in and log out with email and password (Firebase Authentication)
- Session is remembered, so you stay logged in after closing the app
- Forgot password: a reset link is sent to your email
- Protected screens: only logged-in users can see the app, others are redirected to the login screen

**Pantry management (full CRUD)**
- Add, view, edit and delete items (name, category, quantity, unit, expiry date, notes)
- Seven categories with emoji icons (Dairy, Vegetables, Fruits, Meat, Bakery, Drinks, Other)
- Expiry date picker with quick options (Tomorrow, 3 days, 1 week, 2 weeks, 1 month)
- Each item shows a status: **Fresh**, **Expiring soon** or **Expired**
- Search by name and filter by status, with item counts on the filter chips
- Pull down to refresh the list

**Home dashboard and profile**
- Summary of fresh, expiring soon and expired items
- "Use these first" list of items closest to expiry
- Profile screen with your statistics and notification settings

**Smart reminders (local notifications)**
- Reminder at **9:00 AM the day before** an item expires and **on the day** it expires
- Reminders are rescheduled automatically when items are added, edited or deleted
- "Send test notification" button on the Profile screen

**Barcode scan (camera + REST API)**
- Scan a product barcode with the phone camera while adding an item
- The product name and category are fetched from the **Open Food Facts** API and filled in automatically
- Friendly handling of: camera permission denied, product not found and no internet connection
- The camera is on only while the scan screen is open. No photos are saved.

## 🖼️ Screenshots

| Login | Create account | Home |
|:-----:|:--------------:|:----:|
| <img src="docs/screenshots/login.jpg" width="240"> | <img src="docs/screenshots/register.jpg" width="240"> | <img src="docs/screenshots/home.jpg" width="240"> |

| My Pantry | Add item | Barcode autofill |
|:---------:|:--------:|:----------------:|
| <img src="docs/screenshots/pantry.jpg" width="240"> | <img src="docs/screenshots/add-item.jpg" width="240"> | <img src="docs/screenshots/barcode-autofill.jpg" width="240"> |

| Profile | Log out | Expiry reminder (9:00 AM) |
|:-------:|:-------:|:-------------------------:|
| <img src="docs/screenshots/profile.jpg" width="240"> | <img src="docs/screenshots/logout.jpg" width="240"> | <img src="docs/screenshots/notification.jpg" width="240"> |

## 🧰 Tech Stack

| Area | Technology |
|------|------------|
| Framework | React Native with Expo (SDK 58), TypeScript |
| Navigation | Expo Router (file-based routing, route groups, protected routes) |
| Styling | NativeWind (Tailwind CSS for React Native) |
| Authentication | Firebase Authentication (email and password) |
| Database | Cloud Firestore |
| State management | React Context API and custom hooks |
| Notifications | expo-notifications (scheduled local notifications) |
| Camera | expo-camera (barcode scanning) |
| REST API | Open Food Facts |
| Build | EAS Build (Android APK) |

## 🏗️ Project Structure

```
fridgey/
├── assets/                  # App icon, splash and images
├── docs/screenshots/        # Screenshots used in this README
├── src/
│   ├── app/                 # Screens (Expo Router)
│   │   ├── (auth)/          # login, register
│   │   └── (dashboard)/     # protected screens
│   │       ├── (tabs)/      # home, pantry, profile
│   │       ├── add-item.tsx
│   │       └── edit-item.tsx
│   ├── components/          # BarcodeScanner, FormField, ItemForm, PantryItemCard
│   ├── context/             # AuthContext, PantryContext, LoaderContext
│   ├── hooks/               # useAuth, usePantry, useLoader
│   ├── services/            # auth, pantry (Firestore), notification, product (API), firebase
│   ├── types/               # TypeScript types
│   └── utils/               # Expiry date helpers
├── app.json                 # Expo configuration
├── eas.json                 # EAS Build configuration
└── package.json
```

## 🧠 State Management and Architecture

- **Context API with custom hooks:** `AuthContext` holds the current user and auth state, `PantryContext` holds the pantry items, and `LoaderContext` controls a global loading overlay. Screens use the hooks `useAuth()`, `usePantry()` and `useLoader()` instead of using Firebase directly.
- **Service layer:** All Firebase and API calls live in `src/services`, so screens contain only UI logic.
- **Route protection:** The root layout uses `Stack.Protected` guards, so logged-out users can only reach the login and register screens and logged-in users can only reach the dashboard.
- **Async handling:** Every network action shows a loading state and catches errors, then shows a clear message to the user.
- **Performance:** `useMemo` and `useCallback` avoid unnecessary re-renders, lists use `FlatList`, and the React Compiler is enabled.
- **Data per user:** Each Firestore document stores the owner's `userId`, and items are queried and protected by that user ID.

## 🚀 Setup and Run (Development)

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS version)
- [Git](https://git-scm.com/)
- The **Expo Go** app on your Android phone (from the Play Store)

### 1. Clone and install
```bash
git clone https://github.com/yasadidias/fridgey.git
cd fridgey
npm install
```

### 2. Firebase

The Firebase web configuration is already included in `src/services/firebase.ts`, so the app connects to the author's Firebase project and runs without any extra setup. (Firebase web config values are not secrets. Data is protected by Firebase Authentication and the Firestore security rules shown below.)

> The author's Firebase project may be removed after the module assessment is finished. If the app cannot connect, use your own Firebase project as described below.

**To use your own Firebase project:**
1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. **Authentication → Sign-in method:** enable **Email/Password**.
3. **Firestore Database:** create a database.
4. **Project settings → Your apps:** add a **Web app** and copy its config values.
5. Replace the values inside `firebaseConfig` in `src/services/firebase.ts` with your own.
6. In **Firestore → Rules**, allow each user to access only their own items:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /pantryItems/{itemId} {
      allow read: if request.auth != null
                  && resource.data.userId == request.auth.uid;

      allow create: if request.auth != null
                    && request.resource.data.userId == request.auth.uid;

      allow update: if request.auth != null
                    && resource.data.userId == request.auth.uid
                    && request.resource.data.userId == request.auth.uid;

      allow delete: if request.auth != null
                    && resource.data.userId == request.auth.uid;
    }
  }
}
```

### 3. Run the app
```bash
npx expo start
```
Scan the QR code with **Expo Go** on your Android phone (the phone and laptop must be on the same Wi-Fi network).

> **Note:** Inside Expo Go, notification support is limited. For the full reminder behaviour, use the APK.

## 📦 Build the APK

The APK is built in the cloud with [EAS Build](https://docs.expo.dev/build/introduction/).

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

When the build finishes, EAS gives a link to download the `.apk` file. The `preview` profile in `eas.json` is set to produce an APK.

## ✅ Tested On

- Real Android phone (installed from the built APK)
- Register, login, session persistence, forgot password
- Add, edit, delete, search and filter
- Test notification and the scheduled 9:00 AM expiry reminder
- Barcode scan with camera permission

## 🙏 Credits

- Product data from **[Open Food Facts](https://world.openfoodfacts.org/)** (open database, ODbL licence).
- Icons from [Ionicons](https://ionic.io/ionicons).

## 👩‍💻 Author

**Yasadi Dias**
GitHub: [@yasadidias](https://github.com/yasadidias)