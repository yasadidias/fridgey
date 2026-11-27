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
import { registerUser } from "../../services/auth.service"
import { getAuthErrorMessage } from "../../utils/authErrors"

export default function Register() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const { showLoader, hideLoader } = useLoader()

  const handleRegister = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address")
      return
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }
    setError("")

    try {
      showLoader()
      await registerUser(email.trim(), password)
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
        contentContainerClassName="flex-grow justify-center px-6 py-10"
        keyboardShouldPersistTaps="handled"
      >
        <View className="mb-8 items-center">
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
            Create account
          </Text>
          <Text className="mb-6 text-gray-500">Start tracking your food</Text>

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
            placeholder="At least 6 characters"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Text className="mb-1 font-medium text-gray-700">
            Confirm password
          </Text>
          <TextInput
            className="mb-4 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
            placeholder="Repeat your password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          {error !== "" && (
            <Text className="mb-3 text-sm text-red-600">{error}</Text>
          )}

          <Pressable
            className="items-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
            onPress={handleRegister}
          >
            <Text className="text-base font-bold text-white">Sign up</Text>
          </Pressable>
        </View>

        <Text className="mt-6 text-center text-gray-600">
          Already have an account?{" "}
          <Link href="/login" asChild>
            <Text className="font-bold text-green-700">Log in</Text>
          </Link>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}