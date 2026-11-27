import { Text, View } from "react-native"

export default function Pantry() {
  return (
    <View className="flex-1 items-center justify-center bg-green-50 px-6">
      <Text className="text-3xl font-bold text-green-900">Pantry 🥛</Text>
      <Text className="mt-2 text-gray-600">Your items will appear here</Text>
    </View>
  )
}