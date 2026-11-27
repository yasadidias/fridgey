import { Pressable, Text, View } from "react-native"
import { useAuth } from "../../../hooks/useAuth"
import { logoutUser } from "../../../services/auth.service"

export default function Profile() {
  const { user } = useAuth()

  return (
    <View className="flex-1 items-center justify-center bg-green-50 px-6">
      <Text className="text-3xl font-bold text-green-900">Profile 👤</Text>
      <Text className="mt-2 text-gray-600">{user?.email}</Text>

      <Pressable
        className="mt-8 rounded-2xl bg-red-500 px-8 py-4 active:bg-red-600"
        onPress={logoutUser}
      >
        <Text className="font-bold text-white">Log out</Text>
      </Pressable>
    </View>
  )
}