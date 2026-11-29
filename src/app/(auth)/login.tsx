import { Ionicons } from "@expo/vector-icons"
import { Link } from "expo-router"
import { useState } from "react"
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import FormField from "../../components/FormField"
import { useLoader } from "../../hooks/useLoader"
import { loginUser, resetPassword } from "../../services/auth.service"
import { getAuthErrorMessage } from "../../utils/authErrors"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [info, setInfo] = useState("")
  const { showLoader, hideLoader } = useLoader()
  const insets = useSafeAreaInsets()

  const handleLogin = async () => {
    setInfo("")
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

  const handleForgotPassword = async () => {
    setInfo("")
    if (!email.trim()) {
      setError("Enter your email above, then tap Forgot password")
      return
    }
    setError("")

    try {
      showLoader()
      await resetPassword(email.trim())
      setInfo(
        `Password reset link sent to ${email.trim()}. Check your inbox (and spam folder).`
      )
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
        contentContainerClassName="flex-grow"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          className="items-center rounded-b-[40px] bg-green-600 pb-16"
          style={{ paddingTop: insets.top + 24 }}
        >
          <View className="mb-3 h-28 w-28 items-center justify-center rounded-full bg-white shadow-lg">
            <Image
              source={require("../../../assets/images/splash-icon.png")}
              style={{ width: 88, height: 88 }}
              resizeMode="contain"
            />
          </View>
          <Text className="text-3xl font-bold text-white">Fridgey</Text>
          <Text className="mt-1 text-base text-green-100">
            Never let food go to waste
          </Text>
        </View>

        {/* Form card */}
        <View className="-mt-8 mx-6 rounded-3xl bg-white p-6 shadow-lg">
          <Text className="mb-1 text-2xl font-bold text-gray-900">
            Welcome back
          </Text>
          <Text className="mb-6 text-gray-500">Log in to your account</Text>

          <FormField
            label="Email"
            icon="mail-outline"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <FormField
            label="Password"
            icon="lock-closed-outline"
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Pressable
            className="-mt-2 mb-4 self-end"
            onPress={handleForgotPassword}
            hitSlop={8}
          >
            <Text className="text-sm font-semibold text-green-700">
              Forgot password?
            </Text>
          </Pressable>

          {error !== "" && (
            <View className="mb-4 flex-row items-center rounded-xl bg-red-50 p-3">
              <Ionicons name="alert-circle" size={18} color="#DC2626" />
              <Text className="ml-2 flex-1 text-sm text-red-600">{error}</Text>
            </View>
          )}

          {info !== "" && (
            <View className="mb-4 flex-row items-center rounded-xl bg-green-50 p-3">
              <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
              <Text className="ml-2 flex-1 text-sm text-green-700">{info}</Text>
            </View>
          )}

          <Pressable
            className="flex-row items-center justify-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
            onPress={handleLogin}
          >
            <Text className="mr-2 text-base font-bold text-white">Log in</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        <Text className="my-8 text-center text-gray-600">
          Don't have an account?{" "}
          <Link href="/register" asChild>
            <Text className="font-bold text-green-700">Sign up</Text>
          </Link>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}