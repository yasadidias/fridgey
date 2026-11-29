import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth"
import { auth } from "./firebase"

export const registerUser = async (email: string, password: string) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  return credential.user
}

export const loginUser = async (email: string, password: string) => {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  return credential.user
}

export const logoutUser = async () => {
  await signOut(auth)
}

export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email)
}