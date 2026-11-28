import { Ionicons } from "@expo/vector-icons"
import { Alert, Pressable, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useAuth } from "../../../hooks/useAuth"
import { usePantry } from "../../../hooks/usePantry"
import { logoutUser } from "../../../services/auth.service"
import { sendTestNotification } from "../../../services/notification.service"

export default function Profile() {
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
    <SafeAreaView className="flex-1 bg-green-50" edges={["top"]}>
      <View className="px-6 pt-4">
        <Text className="mb-6 text-3xl font-bold text-green-900">Profile</Text>

        <View className="items-center rounded-3xl bg-white p-6 shadow-sm">
          <View className="h-24 w-24 items-center justify-center rounded-full bg-green-600">
            <Text className="text-5xl font-bold text-white">{initial}</Text>
          </View>
          <Text className="mt-4 text-lg font-bold text-gray-900">{email}</Text>
          <Text className="mt-1 text-sm text-gray-500">
            Member since {memberSince}
          </Text>
        </View>

        <View className="mt-4 flex-row items-center rounded-2xl bg-white p-4">
          <View className="mr-4 h-12 w-12 items-center justify-center rounded-xl bg-green-50">
            <Ionicons name="basket" size={24} color="#16A34A" />
          </View>
          <View className="flex-1">
            <Text className="text-base font-bold text-gray-900">
              Items tracked
            </Text>
            <Text className="text-sm text-gray-500">
              Currently in your pantry
            </Text>
          </View>
          <Text className="text-2xl font-bold text-green-700">
            {items.length}
          </Text>
        </View>

        <Pressable
          className="mt-4 flex-row items-center justify-center rounded-2xl border border-green-200 bg-white py-4 active:bg-green-50"
          onPress={handleTestNotification}
        >
          <Ionicons name="notifications" size={22} color="#16A34A" />
          <Text className="ml-2 text-base font-bold text-green-700">
            Send test notification
          </Text>
        </Pressable>

        <Pressable
          className="mt-3 flex-row items-center justify-center rounded-2xl border border-red-200 bg-red-50 py-4 active:bg-red-100"
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={22} color="#DC2626" />
          <Text className="ml-2 text-base font-bold text-red-600">Log out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}