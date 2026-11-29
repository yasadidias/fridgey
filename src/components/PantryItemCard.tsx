import { Ionicons } from "@expo/vector-icons"
import { Pressable, Text, View } from "react-native"
import { PantryCategory, PantryItem } from "../types/pantry"
import { ExpiryStatus, getExpiryLabel, getExpiryStatus } from "../utils/expiry"

const CATEGORY_EMOJI: Record<PantryCategory, string> = {
  Dairy: "🥛",
  Vegetables: "🥕",
  Fruits: "🍎",
  Meat: "🍗",
  Bakery: "🍞",
  Drinks: "🧃",
  Other: "📦"
}

const STATUS_STYLES: Record<
  ExpiryStatus,
  {
    badge: string
    text: string
    label: string
    accent: string
    tile: string
    icon: keyof typeof Ionicons.glyphMap
    color: string
  }
> = {
  fresh: {
    badge: "bg-green-100",
    text: "text-green-700",
    label: "Fresh",
    accent: "bg-green-500",
    tile: "bg-green-50",
    icon: "checkmark-circle",
    color: "#15803D"
  },
  soon: {
    badge: "bg-amber-100",
    text: "text-amber-700",
    label: "Expiring soon",
    accent: "bg-amber-400",
    tile: "bg-amber-50",
    icon: "time",
    color: "#B45309"
  },
  expired: {
    badge: "bg-red-100",
    text: "text-red-700",
    label: "Expired",
    accent: "bg-red-500",
    tile: "bg-red-50",
    icon: "alert-circle",
    color: "#B91C1C"
  }
}

interface Props {
  item: PantryItem
  onPress?: () => void
}

export default function PantryItemCard({ item, onPress }: Props) {
  const status = STATUS_STYLES[getExpiryStatus(item.expiryDate)]

  return (
    <Pressable
      onPress={onPress}
      className="mb-3 flex-row overflow-hidden rounded-2xl bg-white shadow-sm active:opacity-80"
    >
      <View className={`w-1.5 ${status.accent}`} />

      <View className="flex-1 flex-row items-center p-4">
        <View
          className={`mr-4 h-14 w-14 items-center justify-center rounded-2xl ${status.tile}`}
        >
          <Text className="text-3xl">{CATEGORY_EMOJI[item.category]}</Text>
        </View>

        <View className="flex-1 pr-2">
          <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
            {item.name}
          </Text>
          <View className="mt-0.5 flex-row items-center">
            <Ionicons name="cube-outline" size={14} color="#6B7280" />
            <Text className="ml-1 text-sm text-gray-500">
              {item.quantity} {item.unit}
            </Text>
          </View>
          <View className="mt-0.5 flex-row items-center">
            <Ionicons name="calendar-outline" size={14} color={status.color} />
            <Text className={`ml-1 text-sm font-medium ${status.text}`}>
              {getExpiryLabel(item.expiryDate)}
            </Text>
          </View>
        </View>

        <View
          className={`flex-row items-center rounded-full px-2.5 py-1 ${status.badge}`}
        >
          <Ionicons name={status.icon} size={12} color={status.color} />
          <Text className={`ml-1 text-xs font-bold ${status.text}`}>
            {status.label}
          </Text>
        </View>
      </View>
    </Pressable>
  )
}