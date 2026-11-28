import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useMemo } from "react"
import { Pressable, ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import PantryItemCard from "../../../components/PantryItemCard"
import { useAuth } from "../../../hooks/useAuth"
import { usePantry } from "../../../hooks/usePantry"
import { getExpiryStatus } from "../../../utils/expiry"

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

interface StatCardProps {
  label: string
  value: number
  bg: string
  text: string
}

const StatCard = ({ label, value, bg, text }: StatCardProps) => (
  <View className={`flex-1 rounded-2xl p-4 ${bg}`}>
    <Text className={`text-3xl font-bold ${text}`}>{value}</Text>
    <Text className={`mt-1 text-xs font-semibold ${text}`}>{label}</Text>
  </View>
)

export default function Home() {
  const router = useRouter()
  const { user } = useAuth()
  const { items } = usePantry()

  const stats = useMemo(() => {
    let fresh = 0
    let soon = 0
    let expired = 0
    items.forEach((item) => {
      const status = getExpiryStatus(item.expiryDate)
      if (status === "fresh") fresh++
      else if (status === "soon") soon++
      else expired++
    })
    return { fresh, soon, expired }
  }, [items])

  // items are already sorted by expiry date (soonest first)
  const useFirst = useMemo(
    () =>
      items.filter((item) => getExpiryStatus(item.expiryDate) !== "fresh").slice(0, 3),
    [items]
  )

  const name = user?.email?.split("@")[0] ?? ""
  const needAttention = stats.soon + stats.expired

  return (
    <SafeAreaView className="flex-1 bg-green-50" edges={["top"]}>
      <ScrollView contentContainerClassName="px-6 pb-8 pt-4">
        <Text className="text-base text-gray-500">{getGreeting()} 👋</Text>
        <Text className="mb-5 text-3xl font-bold text-green-900">{name}</Text>

        <View className="mb-4 rounded-3xl bg-green-600 p-6">
          <Text className="text-sm font-medium text-green-100">
            In your pantry
          </Text>
          <Text className="mt-1 text-5xl font-bold text-white">
            {items.length}
          </Text>
          <Text className="mt-1 text-base text-green-100">
            {needAttention === 0
              ? "Everything looks fresh 🎉"
              : `${needAttention} item${needAttention === 1 ? "" : "s"} need${needAttention === 1 ? "s" : ""} your attention`}
          </Text>
        </View>

        <View className="mb-6 flex-row gap-3">
          <StatCard
            label="Fresh"
            value={stats.fresh}
            bg="bg-green-100"
            text="text-green-700"
          />
          <StatCard
            label="Expiring soon"
            value={stats.soon}
            bg="bg-amber-100"
            text="text-amber-700"
          />
          <StatCard
            label="Expired"
            value={stats.expired}
            bg="bg-red-100"
            text="text-red-700"
          />
        </View>

        <Text className="mb-3 text-xl font-bold text-gray-900">
          Use these first
        </Text>

        {useFirst.length === 0 ? (
          <View className="items-center rounded-2xl bg-white p-6">
            <Text className="text-4xl">✨</Text>
            <Text className="mt-2 text-center text-gray-500">
              Nothing is expiring soon. Nice work!
            </Text>
          </View>
        ) : (
          useFirst.map((item) => (
            <PantryItemCard
              key={item.id}
              item={item}
              onPress={() =>
                router.push({ pathname: "/edit-item", params: { id: item.id } })
              }
            />
          ))
        )}

        <Pressable
          className="mt-4 flex-row items-center justify-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
          onPress={() => router.push("/add-item")}
        >
          <Ionicons name="add-circle" size={22} color="#FFFFFF" />
          <Text className="ml-2 text-base font-bold text-white">Add item</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}