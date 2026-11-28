import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import PantryItemCard from "../../../components/PantryItemCard"
import { usePantry } from "../../../hooks/usePantry"

export default function Pantry() {
  const router = useRouter()
  const { items, loading, refreshItems } = usePantry()

  return (
    <SafeAreaView className="flex-1 bg-green-50" edges={["top"]}>
      <View className="flex-row items-center justify-between px-6 pb-3 pt-4">
        <View>
          <Text className="text-3xl font-bold text-green-900">My Pantry</Text>
          <Text className="text-gray-500">
            {items.length} item{items.length === 1 ? "" : "s"}
          </Text>
        </View>
        <Pressable
          className="h-12 w-12 items-center justify-center rounded-full bg-green-600 active:bg-green-700"
          onPress={() => router.push("/add-item")}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </Pressable>
      </View>

      {loading && items.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2E7D4F" />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PantryItemCard
              item={item}
              onPress={() =>
                router.push({ pathname: "/edit-item", params: { id: item.id } })
              }
            />
          )}
          contentContainerClassName="px-6 pb-6"
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshItems}
              colors={["#16A34A"]}
            />
          }
          ListEmptyComponent={
            <View className="items-center pt-24">
              <Text className="text-6xl">🧺</Text>
              <Text className="mt-4 text-xl font-bold text-gray-800">
                Your pantry is empty
              </Text>
              <Text className="mt-1 text-center text-gray-500">
                Tap the + button to add your first item
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  )
}