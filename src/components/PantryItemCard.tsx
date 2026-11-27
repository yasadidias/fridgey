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
  { badge: string; text: string; label: string }
> = {
  fresh: { badge: "bg-green-100", text: "text-green-700", label: "Fresh" },
  soon: {
    badge: "bg-amber-100",
    text: "text-amber-700",
    label: "Expiring soon"
  },
  expired: { badge: "bg-red-100", text: "text-red-700", label: "Expired" }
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
      className="mb-3 flex-row items-center rounded-2xl bg-white p-4 shadow-sm active:opacity-80"
    >
      <View className="mr-4 h-14 w-14 items-center justify-center rounded-2xl bg-green-50">
        <Text className="text-3xl">{CATEGORY_EMOJI[item.category]}</Text>
      </View>

      <View className="flex-1">
        <Text className="text-lg font-bold text-gray-900">{item.name}</Text>
        <Text className="text-sm text-gray-500">
          {item.quantity} {item.unit} · {getExpiryLabel(item.expiryDate)}
        </Text>
      </View>

      <View className={`rounded-full px-3 py-1 ${status.badge}`}>
        <Text className={`text-xs font-bold ${status.text}`}>
          {status.label}
        </Text>
      </View>
    </Pressable>
  )
}