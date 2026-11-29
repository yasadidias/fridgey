import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useMemo, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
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
  const insets = useSafeAreaInsets()
  const { items, loading, refreshItems } = usePantry()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<StatusFilter>("all")

  const counts = useMemo(() => {
    const c: Record<StatusFilter, number> = {
      all: items.length,
      fresh: 0,
      soon: 0,
      expired: 0
    }
    items.forEach((item) => {
      c[getExpiryStatus(item.expiryDate)]++
    })
    return c
  }, [items])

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
    <View className="flex-1 bg-green-50">
      {/* Header */}
      <View
        className="rounded-b-[32px] bg-green-600 px-6 pb-6"
        style={{ paddingTop: insets.top + 8 }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Image
              source={require("../../../../assets/images/splash-icon.png")}
              style={{ width: 64, height: 64, marginRight: 8 }}
              resizeMode="contain"
            />
            <View>
              <Text className="text-3xl font-bold text-white">My Pantry</Text>
              <Text className="text-green-100">
                {filteredItems.length} item
                {filteredItems.length === 1 ? "" : "s"}
              </Text>
            </View>
          </View>
          <Pressable
            className="h-12 w-12 items-center justify-center rounded-full bg-white active:opacity-80"
            onPress={() => router.push("/add-item")}
          >
            <Ionicons name="add" size={28} color="#16A34A" />
          </Pressable>
        </View>

        <View className="mt-3 flex-row items-center rounded-2xl bg-white px-4">
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput
            className="flex-1 px-3 py-3 text-base text-gray-900"
            placeholder="Search items..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
          {search !== "" && (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </Pressable>
          )}
        </View>
      </View>

      {/* Filter chips */}
      <View className="my-3">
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
                  {f.label} ({counts[f.key]})
                </Text>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      {loading && items.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#16A34A" />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <PantryItemCard
              item={item}
              onPress={() =>
                router.push({ pathname: "/edit-item", params: { id: item.id } })
              }
            />
          )}
          contentContainerClassName="px-6 pb-6 pt-1"
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshItems}
              colors={["#16A34A"]}
            />
          }
          ListEmptyComponent={
            items.length === 0 ? (
              <View className="items-center pt-16">
                <Image
                  source={require("../../../../assets/images/splash-icon.png")}
                  style={{ width: 140, height: 140 }}
                  resizeMode="contain"
                />
                <Text className="mt-4 text-xl font-bold text-gray-800">
                  Your pantry is empty
                </Text>
                <Text className="mt-1 text-center text-gray-500">
                  Tap the + button to add your first item
                </Text>
              </View>
            ) : (
              <View className="items-center pt-16">
                <View className="h-20 w-20 items-center justify-center rounded-full bg-green-100">
                  <Ionicons name="search" size={36} color="#16A34A" />
                </View>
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
    </View>
  )
}