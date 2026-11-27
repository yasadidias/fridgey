import { useRouter } from "expo-router"
import { Pressable, Text, View } from "react-native"

export default function Pantry() {
  const router = useRouter()

  return (
    <View className="flex-1 items-center justify-center bg-green-50 px-6">
      <Text className="text-3xl font-bold text-green-900">Pantry 🥛</Text>
      <Text className="mt-2 text-gray-600">Your items will appear here</Text>

      <Pressable
        className="mt-8 rounded-2xl bg-green-600 px-8 py-4 active:bg-green-700"
        onPress={() => router.push("/add-item")}
      >
        <Text className="font-bold text-white">+ Add item</Text>
      </Pressable>
    </View>
  )
}