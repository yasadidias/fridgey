import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useMemo } from "react"
import { Image, Pressable, ScrollView, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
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
  icon: keyof typeof Ionicons.glyphMap
  iconColor: string
  iconBg: string
  valueColor: string
}

const StatCard = ({
  label,
  value,
  icon,
  iconColor,
  iconBg,
  valueColor,
}: StatCardProps) => (
  <View className="flex-1 rounded-2xl bg-white p-3 shadow-md">
    <View
      className={`mb-2 h-9 w-9 items-center justify-center rounded-full ${iconBg}`}
    >
      <Ionicons name={icon} size={18} color={iconColor} />
    </View>
    <Text className={`text-2xl font-bold ${valueColor}`}>{value}</Text>
    <Text className="text-xs font-medium text-gray-500" numberOfLines={1}>
      {label}
    </Text>
  </View>
)

export default function Home() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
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
      items
        .filter((item) => getExpiryStatus(item.expiryDate) !== "fresh")
        .slice(0, 3),
    [items]
  )

  const name = user?.email?.split("@")[0] ?? ""
  const initial = name.charAt(0).toUpperCase()
  const needAttention = stats.soon + stats.expired

  return (
    <ScrollView
      className="flex-1 bg-green-50"
      contentContainerClassName="pb-8"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        className="rounded-b-[40px] bg-green-600 px-6 pb-20"
        style={{ paddingTop: insets.top + 16 }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-4">
            <Text className="text-base text-green-100">
              {getGreeting()} 👋
            </Text>
            <Text className="text-2xl font-bold text-white" numberOfLines={1}>
              {name}
            </Text>
          </View>
          <Pressable
            className="h-12 w-12 items-center justify-center rounded-full bg-white"
            onPress={() => router.push("/profile")}
          >
            <Text className="text-xl font-bold text-green-700">{initial}</Text>
          </Pressable>
        </View>

        <View className="mt-6 flex-row items-center justify-between">
          <View className="flex-1 pr-2">
            <Text className="text-sm font-medium text-green-100">
              In your pantry
            </Text>
            <Text className="text-6xl font-bold text-white">
              {items.length}
            </Text>
            <Text className="mt-1 text-base text-green-100">
              {needAttention === 0
                ? "Everything looks fresh 🎉"
                : `${needAttention} item${needAttention === 1 ? "" : "s"} need${needAttention === 1 ? "s" : ""} your attention`}
            </Text>
          </View>
          <Image
            source={require("../../../../assets/images/splash-icon.png")}
            style={{ width: 110, height: 110 }}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* Stat cards (overlap the header) */}
      <View className="-mt-12 mb-6 flex-row gap-3 px-6">
        <StatCard
          label="Fresh"
          value={stats.fresh}
          icon="leaf"
          iconColor="#16A34A"
          iconBg="bg-green-100"
          valueColor="text-green-700"
        />
        <StatCard
          label="Expiring soon"
          value={stats.soon}
          icon="time"
          iconColor="#D97706"
          iconBg="bg-amber-100"
          valueColor="text-amber-700"
        />
        <StatCard
          label="Expired"
          value={stats.expired}
          icon="alert-circle"
          iconColor="#DC2626"
          iconBg="bg-red-100"
          valueColor="text-red-700"
        />
      </View>

      {/* Use these first */}
      <View className="mb-3 flex-row items-center justify-between px-6">
        <Text className="text-xl font-bold text-gray-900">Use these first</Text>
        <Pressable onPress={() => router.push("/pantry")} hitSlop={8}>
          <Text className="font-semibold text-green-700">See all</Text>
        </Pressable>
      </View>

      <View className="px-6">
        {useFirst.length === 0 ? (
          <View className="items-center rounded-2xl bg-white p-6 shadow-sm">
            <Image
              source={require("../../../../assets/images/splash-icon.png")}
              style={{ width: 90, height: 90 }}
              resizeMode="contain"
            />
            <Text className="mt-2 text-center text-gray-500">
              {items.length === 0
                ? "Your pantry is empty. Add your first item!"
                : "Nothing is expiring soon. Nice work!"}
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
      </View>

      <Pressable
        className="mx-6 mt-4 flex-row items-center justify-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
        onPress={() => router.push("/add-item")}
      >
        <Ionicons name="add-circle" size={22} color="#FFFFFF" />
        <Text className="ml-2 text-base font-bold text-white">Add item</Text>
      </Pressable>

      {/* Tip */}
      <View className="mx-6 mt-5 flex-row items-center rounded-2xl bg-green-100 p-4">
        <Ionicons name="notifications" size={22} color="#15803D" />
        <Text className="ml-3 flex-1 text-sm text-green-800">
          We remind you at 9:00 AM the day before and on the day an item expires.
        </Text>
      </View>
    </ScrollView>
  )
}