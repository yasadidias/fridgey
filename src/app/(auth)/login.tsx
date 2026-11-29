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
  TextInput,
  TextInputProps,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useLoader } from "../../hooks/useLoader"
import { loginUser } from "../../services/auth.service"
import { getAuthErrorMessage } from "../../utils/authErrors"

type FieldProps = TextInputProps & {
  label: string
  icon: keyof typeof Ionicons.glyphMap
  right?: React.ReactNode
}

function Field({ label, icon, right, ...props }: FieldProps) {
  const [focused, setFocused] = useState(false)

  return (
    <View className="mb-4">
      <Text className="mb-1 font-medium text-gray-700">{label}</Text>
      <View
        className={`flex-row items-center rounded-2xl border px-4 ${
          focused ? "border-green-600 bg-white" : "border-gray-200 bg-gray-50"
        }`}
      >
        <Ionicons
          name={icon}
          size={20}
          color={focused ? "#16A34A" : "#9CA3AF"}
        />
        <TextInput
          {...props}
          className="flex-1 px-3 py-3 text-base text-gray-900"
          placeholderTextColor="#9CA3AF"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {right}
      </View>
    </View>
  )
}

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const { showLoader, hideLoader } = useLoader()
  const insets = useSafeAreaInsets()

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

          <Field
            label="Email"
            icon="mail-outline"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Field
            label="Password"
            icon="lock-closed-outline"
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            right={
              <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={10}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9CA3AF"
                />
              </Pressable>
            }
          />

          {error !== "" && (
            <View className="mb-4 flex-row items-center rounded-xl bg-red-50 p-3">
              <Ionicons name="alert-circle" size={18} color="#DC2626" />
              <Text className="ml-2 flex-1 text-sm text-red-600">{error}</Text>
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