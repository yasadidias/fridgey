import { Ionicons } from "@expo/vector-icons"
import { CameraView, useCameraPermissions } from "expo-camera"
import { useRouter } from "expo-router"
import { useRef, useState } from "react"
import {
    ActivityIndicator,
    Alert,
    Linking,
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { fetchProductByBarcode } from "../../services/product.service"

export default function Scan() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [permission, requestPermission] = useCameraPermissions()
  const [loading, setLoading] = useState(false)
  // Stops the camera from firing many times for the same barcode
  const busy = useRef(false)

  const scanAgain = () => {
    busy.current = false
  }

  const handleScanned = async ({ data }: { data: string }) => {
    if (busy.current) return
    busy.current = true
    setLoading(true)

    try {
      const product = await fetchProductByBarcode(data)

      if (product) {
        router.replace({
          pathname: "/add-item",
          params: { name: product.name, category: product.category }
        })
        return
      }

      Alert.alert(
        "Product not found",
        `No product was found for barcode ${data}. You can enter the details yourself.`,
        [
          { text: "Scan again", onPress: scanAgain },
          { text: "Enter manually", onPress: () => router.back() }
        ],
        { cancelable: false }
      )
    } catch (e) {
      Alert.alert(
        "Connection problem",
        "Could not reach the product database. Please check your internet connection.",
        [
          { text: "Try again", onPress: scanAgain },
          { text: "Enter manually", onPress: () => router.back() }
        ],
        { cancelable: false }
      )
    } finally {
      setLoading(false)
    }
  }

  // 1) Still checking the permission
  if (!permission) {
    return (
      <View className="flex-1 items-center justify-center bg-green-50">
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    )
  }

  // 2) Permission not granted yet
  if (!permission.granted) {
    return (
      <View className="flex-1 items-center justify-center bg-green-50 px-8">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <Ionicons name="camera-outline" size={48} color="#16A34A" />
        </View>
        <Text className="mt-6 text-center text-2xl font-bold text-gray-900">
          Camera access needed
        </Text>
        <Text className="mt-2 text-center text-gray-500">
          Fridgey uses the camera only to scan food barcodes. Nothing is saved
          or uploaded.
        </Text>

        <Pressable
          className="mt-8 w-full items-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
          onPress={() =>
            permission.canAskAgain ? requestPermission() : Linking.openSettings()
          }
        >
          <Text className="text-base font-bold text-white">
            {permission.canAskAgain ? "Allow camera" : "Open settings"}
          </Text>
        </Pressable>
        <Pressable className="mt-3 py-3" onPress={() => router.back()}>
          <Text className="font-semibold text-green-700">Go back</Text>
        </Pressable>
      </View>
    )
  }

  // 3) Camera ready
  return (
    <View className="flex-1 bg-black">
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128"]
        }}
        onBarcodeScanned={loading ? undefined : handleScanned}
      />

      {/* Top bar */}
      <View
        className="absolute left-0 right-0 flex-row items-center px-4"
        style={{ top: insets.top + 8 }}
      >
        <Pressable
          className="h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-80"
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color="#14532D" />
        </Pressable>
        <Text className="ml-3 text-xl font-bold text-white">Scan barcode</Text>
      </View>

      {/* Scan frame */}
      <View
        className="absolute inset-0 items-center justify-center"
        pointerEvents="none"
      >
        <View className="h-48 w-72 rounded-3xl border-4 border-green-400" />
      </View>

      {/* Hint */}
      <View
        className="absolute bottom-0 left-0 right-0 items-center px-6"
        style={{ paddingBottom: insets.bottom + 32 }}
      >
        <View className="flex-row items-center rounded-2xl bg-black/60 px-5 py-3">
          {loading ? (
            <>
              <ActivityIndicator color="#FFFFFF" />
              <Text className="ml-3 text-white">Looking up product...</Text>
            </>
          ) : (
            <Text className="text-center text-white">
              Point the camera at the product's barcode
            </Text>
          )}
        </View>
      </View>
    </View>
  )
}