import { Stack } from "expo-router"
import { ActivityIndicator, View } from "react-native"
import { AuthProvider } from "../context/AuthContext"
import { LoaderProvider } from "../context/LoaderContext"
import "../global.css"
import { useAuth } from "../hooks/useAuth"

function RootNavigator() {
  const { user, initializing } = useAuth()

  if (initializing) {
    return (
      <View className="flex-1 items-center justify-center bg-green-50">
        <ActivityIndicator size="large" color="#2E7D4F" />
      </View>
    )
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(dashboard)" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <LoaderProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </LoaderProvider>
  )
}