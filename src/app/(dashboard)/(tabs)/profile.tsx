import { Ionicons } from "@expo/vector-icons"
import { useMemo } from "react"
import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useAuth } from "../../../hooks/useAuth"
import { usePantry } from "../../../hooks/usePantry"
import { logoutUser } from "../../../services/auth.service"
import { sendTestNotification } from "../../../services/notification.service"
import { getExpiryStatus } from "../../../utils/expiry"

interface MiniStatProps {
  label: string
  value: number
  color: string
}

const MiniStat = ({ label, value, color }: MiniStatProps) => (
  <View className="flex-1 items-center">
    <Text className={`text-2xl font-bold ${color}`}>{value}</Text>
    <Text className="text-xs text-gray-500">{label}</Text>
  </View>
)

interface RowProps {
  icon: keyof typeof Ionicons.glyphMap
  iconColor: string
  iconBg: string
  title: string
  subtitle: string
  onPress?: () => void
}

const Row = ({
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  onPress
}: RowProps) => (
  <Pressable
    disabled={!onPress}
    onPress={onPress}
    className="flex-row items-center p-4 active:bg-gray-50"
  >
    <View
      className={`mr-4 h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}
    >
      <Ionicons name={icon} size={22} color={iconColor} />
    </View>
    <View className="flex-1">
      <Text className="text-base font-bold text-gray-900">{title}</Text>
      <Text className="text-sm text-gray-500">{subtitle}</Text>
    </View>
    {onPress && <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />}
  </Pressable>
)

export default function Profile() {
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const { items } = usePantry()

  const email = user?.email ?? ""
  const initial = email.charAt(0).toUpperCase()
  const memberSince = user?.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
      })
    : "-"

  const stats = useMemo(() => {
    let soon = 0
    let expired = 0
    items.forEach((item) => {
      const status = getExpiryStatus(item.expiryDate)
      if (status === "soon") soon++
      else if (status === "expired") expired++
    })
    return { soon, expired }
  }, [items])

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: () => {
          logoutUser()
        }
      }
    ])
  }

  const handleTestNotification = async () => {
    try {
      const ok = await sendTestNotification()
      if (ok) {
        Alert.alert(
          "Test notification scheduled",
          "You will get a notification in about 5 seconds."
        )
      } else {
        Alert.alert(
          "Permission needed",
          "Please allow notifications for Fridgey in your phone settings."
        )
      }
    } catch (e) {
      Alert.alert("Error", String(e))
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-green-50"
      contentContainerClassName="pb-8"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        className="items-center rounded-b-[40px] bg-green-600 px-6 pb-16"
        style={{ paddingTop: insets.top + 16 }}
      >
        <View className="h-24 w-24 items-center justify-center rounded-full bg-white shadow-lg">
          <Text className="text-5xl font-bold text-green-700">{initial}</Text>
        </View>
        <Text className="mt-3 text-lg font-bold text-white">{email}</Text>
        <Text className="mt-1 text-sm text-green-100">
          Member since {memberSince}
        </Text>
      </View>

      {/* Stats card (overlaps the header) */}
      <View className="-mt-8 mx-6 flex-row rounded-3xl bg-white py-4 shadow-lg">
        <MiniStat label="Items" value={items.length} color="text-green-700" />
        <View className="w-px bg-gray-200" />
        <MiniStat
          label="Expiring soon"
          value={stats.soon}
          color="text-amber-600"
        />
        <View className="w-px bg-gray-200" />
        <MiniStat label="Expired" value={stats.expired} color="text-red-600" />
      </View>

      {/* Settings */}
      <Text className="mx-6 mb-2 mt-6 text-sm font-bold uppercase text-gray-500">
        Notifications
      </Text>
      <View className="mx-6 overflow-hidden rounded-2xl bg-white shadow-sm">
        <Row
          icon="alarm-outline"
          iconColor="#16A34A"
          iconBg="bg-green-50"
          title="Expiry reminders"
          subtitle="Every day at 9:00 AM before an item expires"
        />
        <View className="mx-4 h-px bg-gray-100" />
        <Row
          icon="notifications-outline"
          iconColor="#D97706"
          iconBg="bg-amber-50"
          title="Send test notification"
          subtitle="Check that notifications work"
          onPress={handleTestNotification}
        />
      </View>

      {/* Log out */}
      <Pressable
        className="mx-6 mt-6 flex-row items-center justify-center rounded-2xl border border-red-200 bg-red-50 py-4 active:bg-red-100"
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={22} color="#DC2626" />
        <Text className="ml-2 text-base font-bold text-red-600">Log out</Text>
      </Pressable>

      {/* Footer */}
      <View className="mt-8 items-center">
        <Image
          source={require("../../../../assets/images/splash-icon.png")}
          style={{ width: 64, height: 64 }}
          resizeMode="contain"
        />
        <Text className="mt-1 text-sm font-semibold text-green-800">
          Fridgey
        </Text>
        <Text className="text-xs text-gray-400">Version 1.0.0</Text>
      </View>
    </ScrollView>
  )
}