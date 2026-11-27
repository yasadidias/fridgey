import { Link } from "expo-router"
import { useState } from "react"
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View
} from "react-native"
import { useLoader } from "../../hooks/useLoader"
import { loginUser } from "../../services/auth.service"
import { getAuthErrorMessage } from "../../utils/authErrors"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const { showLoader, hideLoader } = useLoader()

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Please enter your email and password")
      return
    }
    setError("")

    try {
      showLoader()
      await loginUser(email.trim(), password)
    } catch (e: any) {
      setError(getAuthErrorMessage(e.code))
    } finally {
      hideLoader()
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-green-50"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6"
        keyboardShouldPersistTaps="handled"
      >
        <View className="mb-10 items-center">
          <View className="mb-4 h-20 w-20 items-center justify-center rounded-3xl bg-green-600">
            <Text className="text-4xl">🥬</Text>
          </View>
          <Text className="text-3xl font-bold text-green-900">Fridgey</Text>
          <Text className="mt-1 text-base text-gray-500">
            Never let food go to waste
          </Text>
        </View>

        <View className="rounded-3xl bg-white p-6 shadow-lg">
          <Text className="mb-1 text-2xl font-bold text-gray-900">
            Welcome back
          </Text>
          <Text className="mb-6 text-gray-500">Log in to your account</Text>

          <Text className="mb-1 font-medium text-gray-700">Email</Text>
          <TextInput
            className="mb-4 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
            placeholder="you@example.com"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text className="mb-1 font-medium text-gray-700">Password</Text>
          <TextInput
            className="mb-4 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
            placeholder="••••••••"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {error !== "" && (
            <Text className="mb-3 text-sm text-red-600">{error}</Text>
          )}

          <Pressable
            className="items-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
            onPress={handleLogin}
          >
            <Text className="text-base font-bold text-white">Log in</Text>
          </Pressable>
        </View>

        <Text className="mt-6 text-center text-gray-600">
          Don't have an account?{" "}
          <Link href="/register" asChild>
            <Text className="font-bold text-green-700">Sign up</Text>
          </Link>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}