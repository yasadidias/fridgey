import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage"
import { getApp, getApps, initializeApp } from "firebase/app"
import {
  Auth,
  getAuth,
  // @ts-ignore - only exported in the React Native build of firebase/auth
  getReactNativePersistence,
  initializeAuth
} from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyAQLVlx-iilrLpwwGJ0Zgv8T8rdgx9hgB8",
  authDomain: "fridgey-b82d0.firebaseapp.com",
  projectId: "fridgey-b82d0",
  storageBucket: "fridgey-b82d0.firebasestorage.app",
  messagingSenderId: "780593091651",
  appId: "1:780593091651:web:026e29830b6518f27af0f6"
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)

// Keep the user logged in even after the app is closed
let auth: Auth
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  })
} catch (e) {
  // Already initialized (happens during fast refresh)
  auth = getAuth(app)
}

export { auth }
export const db = getFirestore(app)