import { Stack } from "expo-router"
import { PantryProvider } from "../../context/PantryContext"

export default function DashboardLayout() {
  return (
    <PantryProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </PantryProvider>
  )
} 