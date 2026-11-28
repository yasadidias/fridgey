import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useMemo, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import PantryItemCard from "../../../components/PantryItemCard"
import { usePantry } from "../../../hooks/usePantry"
import { ExpiryStatus, getExpiryStatus } from "../../../utils/expiry"

type StatusFilter = "all" | ExpiryStatus

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "fresh", label: "Fresh" },
  { key: "soon", label: "Expiring soon" },
  { key: "expired", label: "Expired" }
]

export default function Pantry() {
  const router = useRouter()
  const { items, loading, refreshItems } = usePantry()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<StatusFilter>("all")

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase()
    return items.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(term)
      const matchesFilter =
        filter === "all" || getExpiryStatus(item.expiryDate) === filter
      return matchesSearch && matchesFilter
    })
  }, [items, search, filter])

  return (
    <SafeAreaView className="flex-1 bg-green-50" edges={["top"]}>
      <View className="flex-row items-center justify-between px-6 pb-3 pt-4">
        <View>
          <Text className="text-3xl font-bold text-green-900">My Pantry</Text>
          <Text className="text-gray-500">
            {filteredItems.length} item{filteredItems.length === 1 ? "" : "s"}
          </Text>
        </View>
        <Pressable
          className="h-12 w-12 items-center justify-center rounded-full bg-green-600 active:bg-green-700"
          onPress={() => router.push("/add-item")}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </Pressable>
      </View>

      <View className="mx-6 mb-3 flex-row items-center rounded-2xl bg-white px-4">
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          className="flex-1 px-3 py-3 text-base text-gray-900"
          placeholder="Search items..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
        {search !== "" && (
          <Pressable onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
          </Pressable>
        )}
      </View>

      <View className="mb-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-6 gap-2"
        >
          {FILTERS.map((f) => {
            const selected = filter === f.key
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                className={`rounded-full border px-4 py-2 ${
                  selected
                    ? "border-green-600 bg-green-600"
                    : "border-gray-200 bg-white"
                }`}
              >
                <Text
                  className={`font-medium ${
                    selected ? "text-white" : "text-gray-700"
                  }`}
                >
                  {f.label}
                </Text>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      {loading && items.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2E7D4F" />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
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
            items.length === 0 ? (
              <View className="items-center pt-24">
                <Text className="text-6xl">🧺</Text>
                <Text className="mt-4 text-xl font-bold text-gray-800">
                  Your pantry is empty
                </Text>
                <Text className="mt-1 text-center text-gray-500">
                  Tap the + button to add your first item
                </Text>
              </View>
            ) : (
              <View className="items-center pt-24">
                <Text className="text-6xl">🔍</Text>
                <Text className="mt-4 text-xl font-bold text-gray-800">
                  No items found
                </Text>
                <Text className="mt-1 text-center text-gray-500">
                  Try a different search or filter
                </Text>
              </View>
            )
          }
        />
      )}
    </SafeAreaView>
  )
}