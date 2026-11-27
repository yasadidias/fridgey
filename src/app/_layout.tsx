import { Stack } from "expo-router"
import { AuthProvider } from "../context/AuthContext"
import { LoaderProvider } from "../context/LoaderContext"
import "../global.css"

export default function RootLayout() {
  return (
    <LoaderProvider>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </LoaderProvider>
  )
}