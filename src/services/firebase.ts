import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyAQLVlx-iilrLpwwGJ0Zgv8T8rdgx9hgB8",
  authDomain: "fridgey-b82d0.firebaseapp.com",
  projectId: "fridgey-b82d0",
  storageBucket: "fridgey-b82d0.firebasestorage.app",
  messagingSenderId: "780593091651",
  appId: "1:780593091651:web:026e29830b6518f27af0f6"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)