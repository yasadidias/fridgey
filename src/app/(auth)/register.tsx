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
import { registerUser } from "../../services/auth.service"
import { getAuthErrorMessage } from "../../utils/authErrors"

export default function Register() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const { showLoader, hideLoader } = useLoader()
  const insets = useSafeAreaInsets()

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
            Create account
          </Text>
          <Text className="mb-6 text-gray-500">Start tracking your food</Text>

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
            placeholder="At least 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <FormField
            label="Confirm password"
            icon="shield-checkmark-outline"
            placeholder="Repeat your password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          {error !== "" && (
            <View className="mb-4 flex-row items-center rounded-xl bg-red-50 p-3">
              <Ionicons name="alert-circle" size={18} color="#DC2626" />
              <Text className="ml-2 flex-1 text-sm text-red-600">{error}</Text>
            </View>
          )}

          <Pressable
            className="flex-row items-center justify-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
            onPress={handleRegister}
          >
            <Text className="mr-2 text-base font-bold text-white">Sign up</Text>
            <Ionicons name="person-add-outline" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        <Text className="my-8 text-center text-gray-600">
          Already have an account?{" "}
          <Link href="/login" asChild>
            <Text className="font-bold text-green-700">Log in</Text>
          </Link>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}