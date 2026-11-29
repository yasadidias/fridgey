import { Ionicons } from "@expo/vector-icons"
import DateTimePicker from "@react-native-community/datetimepicker"
import { useRouter } from "expo-router"
import { useState } from "react"
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useLoader } from "../hooks/useLoader"
import { ScannedProduct } from "../services/product.service"
import { PantryCategory } from "../types/pantry"
import {
  formatDisplayDate,
  getExpiryLabel,
  parseISODate,
  toISODate
} from "../utils/expiry"
import BarcodeScanner from "./BarcodeScanner"
import FormField from "./FormField"

const CATEGORIES: { label: PantryCategory; emoji: string }[] = [
  { label: "Dairy", emoji: "🥛" },
  { label: "Vegetables", emoji: "🥕" },
  { label: "Fruits", emoji: "🍎" },
  { label: "Meat", emoji: "🍗" },
  { label: "Bakery", emoji: "🍞" },
  { label: "Drinks", emoji: "🧃" },
  { label: "Other", emoji: "📦" }
]

const QUICK_DATES: { label: string; days: number }[] = [
  { label: "Tomorrow", days: 1 },
  { label: "3 days", days: 3 },
  { label: "1 week", days: 7 },
  { label: "2 weeks", days: 14 },
  { label: "1 month", days: 30 }
]

const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000)

export interface ItemFormValues {
  name: string
  category: PantryCategory
  quantity: number
  unit: string
  expiryDate: string
  notes: string
}

interface Props {
  title: string
  submitLabel: string
  initialValues?: ItemFormValues
  onSubmit: (values: ItemFormValues) => Promise<void>
  onDelete?: () => void
}

export default function ItemForm({
  title,
  submitLabel,
  initialValues,
  onSubmit,
  onDelete
}: Props) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { showLoader, hideLoader } = useLoader()

  const [name, setName] = useState(initialValues?.name ?? "")
  const [category, setCategory] = useState<PantryCategory>(
    initialValues?.category ?? "Dairy"
  )
  const [quantity, setQuantity] = useState(
    initialValues ? String(initialValues.quantity) : "1"
  )
  const [unit, setUnit] = useState(initialValues?.unit ?? "pcs")
  const [expiry, setExpiry] = useState(
    initialValues ? parseISODate(initialValues.expiryDate) : daysFromNow(7)
  )
  const [showPicker, setShowPicker] = useState(false)
  const [notes, setNotes] = useState(initialValues?.notes ?? "")
  const [error, setError] = useState("")
  const [scanning, setScanning] = useState(false)
  const [filledFromScan, setFilledFromScan] = useState(false)

  // The scan button is shown only when adding a new item
  const isEditing = !!onDelete

  const selectedEmoji =
    CATEGORIES.find((c) => c.label === category)?.emoji ?? "📦"

  const handleProduct = (product: ScannedProduct) => {
    setName(product.name)
    setCategory(product.category)
    setFilledFromScan(true)
    setScanning(false)
  }

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Please enter the item name")
      return
    }
    const qty = Number(quantity)
    if (!qty || qty <= 0) {
      setError("Quantity must be greater than 0")
      return
    }
    setError("")

    try {
      showLoader()
      await onSubmit({
        name: name.trim(),
        category,
        quantity: qty,
        unit: unit.trim() || "pcs",
        expiryDate: toISODate(expiry),
        notes: notes.trim()
      })
    } catch (e) {
      setError("Could not save the item. Please try again.")
    } finally {
      hideLoader()
    }
  }

  return (
    <View className="flex-1 bg-green-50">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="pb-10"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View
            className="rounded-b-[32px] bg-green-600 px-6 pb-12"
            style={{ paddingTop: insets.top + 12 }}
          >
            <View className="flex-row items-center">
              <Pressable
                className="h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-80"
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={22} color="#14532D" />
              </Pressable>
              <View className="ml-4 flex-1">
                <Text className="text-2xl font-bold text-white">{title}</Text>
                <Text className="text-green-100">
                  {isEditing
                    ? "Update the details"
                    : "Track a new item in your pantry"}
                </Text>
              </View>
              <Text className="text-5xl">{selectedEmoji}</Text>
            </View>
          </View>

          {/* Form card */}
          <View className="-mt-6 mx-6 rounded-3xl bg-white p-5 shadow-lg">
            {!isEditing && (
              <Pressable
                className="mb-4 flex-row items-center justify-center rounded-2xl border border-dashed border-green-400 bg-green-50 py-3 active:bg-green-100"
                onPress={() => setScanning(true)}
              >
                <Ionicons name="barcode-outline" size={22} color="#16A34A" />
                <Text className="ml-2 font-semibold text-green-700">
                  Scan barcode to autofill
                </Text>
              </Pressable>
            )}

            {filledFromScan && (
              <View className="mb-3 flex-row items-center">
                <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
                <Text className="ml-1 text-sm text-green-700">
                  Filled from the barcode. Please check the details.
                </Text>
              </View>
            )}

            <FormField
              label="Item name"
              icon="pricetag-outline"
              placeholder="e.g. Fresh milk"
              value={name}
              onChangeText={setName}
            />

            <Text className="mb-2 font-medium text-gray-700">Category</Text>
            <View className="mb-4 flex-row flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const selected = category === c.label
                return (
                  <Pressable
                    key={c.label}
                    onPress={() => setCategory(c.label)}
                    className={`items-center rounded-2xl border px-3 py-2 ${
                      selected
                        ? "border-green-600 bg-green-50"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <Text className="text-2xl">{c.emoji}</Text>
                    <Text
                      className={`text-xs font-medium ${
                        selected ? "text-green-700" : "text-gray-600"
                      }`}
                    >
                      {c.label}
                    </Text>
                  </Pressable>
                )
              })}
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <FormField
                  label="Quantity"
                  icon="layers-outline"
                  keyboardType="numeric"
                  value={quantity}
                  onChangeText={setQuantity}
                />
              </View>
              <View className="flex-1">
                <FormField
                  label="Unit"
                  icon="scale-outline"
                  placeholder="pcs, kg, L"
                  value={unit}
                  onChangeText={setUnit}
                />
              </View>
            </View>

            <Text className="mb-1 font-medium text-gray-700">Expiry date</Text>
            <Pressable
              className="flex-row items-center rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3"
              onPress={() => setShowPicker(true)}
            >
              <Ionicons name="calendar-outline" size={20} color="#16A34A" />
              <Text className="ml-3 flex-1 text-base text-gray-900">
                {formatDisplayDate(toISODate(expiry))}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#9CA3AF" />
            </Pressable>
            <Text className="mb-2 mt-1 text-sm font-medium text-green-700">
              {getExpiryLabel(toISODate(expiry))}
            </Text>

            <View className="mb-4 flex-row flex-wrap gap-2">
              {QUICK_DATES.map((q) => (
                <Pressable
                  key={q.label}
                  onPress={() => setExpiry(daysFromNow(q.days))}
                  className="rounded-full border border-green-200 bg-green-50 px-3 py-1.5 active:bg-green-100"
                >
                  <Text className="text-sm font-medium text-green-700">
                    {q.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {showPicker && (
              <DateTimePicker
                value={expiry}
                mode="date"
                onChange={(_event, selected) => {
                  setShowPicker(false)
                  if (selected) setExpiry(selected)
                }}
              />
            )}

            <FormField
              label="Notes (optional)"
              icon="document-text-outline"
              placeholder="e.g. Open on Friday"
              value={notes}
              onChangeText={setNotes}
            />

            {error !== "" && (
              <View className="mb-4 flex-row items-center rounded-xl bg-red-50 p-3">
                <Ionicons name="alert-circle" size={18} color="#DC2626" />
                <Text className="ml-2 flex-1 text-sm text-red-600">
                  {error}
                </Text>
              </View>
            )}

            <Pressable
              className="flex-row items-center justify-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
              onPress={handleSubmit}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              <Text className="ml-2 text-base font-bold text-white">
                {submitLabel}
              </Text>
            </Pressable>

            {onDelete && (
              <Pressable
                className="mt-3 flex-row items-center justify-center rounded-2xl border border-red-200 bg-red-50 py-4 active:bg-red-100"
                onPress={onDelete}
              >
                <Ionicons name="trash-outline" size={20} color="#DC2626" />
                <Text className="ml-2 text-base font-bold text-red-600">
                  Delete item
                </Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Barcode scanner (full screen popup) */}
      <Modal
        visible={scanning}
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setScanning(false)}
      >
        <BarcodeScanner
          onClose={() => setScanning(false)}
          onProduct={handleProduct}
        />
      </Modal>
    </View>
  )
}