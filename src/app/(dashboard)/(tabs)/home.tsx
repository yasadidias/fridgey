import { Text, View } from "react-native"
import { useAuth } from "../../../hooks/useAuth"

export default function Home() {
  const { user } = useAuth()

  return (
    <View className="flex-1 items-center justify-center bg-green-50 px-6">
      <Text className="text-3xl font-bold text-green-900">Home 🏠</Text>
      <Text className="mt-2 text-gray-600">{user?.email}</Text>
    </View>
  )
}