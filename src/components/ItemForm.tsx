import { Ionicons } from "@expo/vector-icons"
import DateTimePicker from "@react-native-community/datetimepicker"
import { useRouter } from "expo-router"
import { useState } from "react"
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useLoader } from "../hooks/useLoader"
import { PantryCategory } from "../types/pantry"
import { formatDisplayDate, parseISODate, toISODate } from "../utils/expiry"

const CATEGORIES: { label: PantryCategory; emoji: string }[] = [
  { label: "Dairy", emoji: "🥛" },
  { label: "Vegetables", emoji: "🥕" },
  { label: "Fruits", emoji: "🍎" },
  { label: "Meat", emoji: "🍗" },
  { label: "Bakery", emoji: "🍞" },
  { label: "Drinks", emoji: "🧃" },
  { label: "Other", emoji: "📦" }
]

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
    initialValues
      ? parseISODate(initialValues.expiryDate)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  )
  const [showPicker, setShowPicker] = useState(false)
  const [notes, setNotes] = useState(initialValues?.notes ?? "")
  const [error, setError] = useState("")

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
    <SafeAreaView className="flex-1 bg-green-50">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-row items-center px-4 py-3">
          <Pressable
            className="h-10 w-10 items-center justify-center rounded-full bg-white"
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={22} color="#14532D" />
          </Pressable>
          <Text className="ml-3 text-2xl font-bold text-green-900">
            {title}
          </Text>
        </View>

        <ScrollView
          contentContainerClassName="px-6 pb-10"
          keyboardShouldPersistTaps="handled"
        >
          <View className="rounded-3xl bg-white p-5 shadow-lg">
            <Text className="mb-1 font-medium text-gray-700">Item name</Text>
            <TextInput
              className="mb-4 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
              placeholder="e.g. Fresh milk"
              placeholderTextColor="#9CA3AF"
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
                    className={`rounded-full border px-4 py-2 ${
                      selected
                        ? "border-green-600 bg-green-600"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <Text
                      className={`font-medium ${
                        selected ? "text-white" : "text-gray-700"
                      }`}
                    >
                      {c.emoji} {c.label}
                    </Text>
                  </Pressable>
                )
              })}
            </View>

            <View className="mb-4 flex-row gap-3">
              <View className="flex-1">
                <Text className="mb-1 font-medium text-gray-700">Quantity</Text>
                <TextInput
                  className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
                  keyboardType="numeric"
                  value={quantity}
                  onChangeText={setQuantity}
                />
              </View>
              <View className="flex-1">
                <Text className="mb-1 font-medium text-gray-700">Unit</Text>
                <TextInput
                  className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
                  placeholder="pcs, kg, L"
                  placeholderTextColor="#9CA3AF"
                  value={unit}
                  onChangeText={setUnit}
                />
              </View>
            </View>

            <Text className="mb-1 font-medium text-gray-700">Expiry date</Text>
            <Pressable
              className="mb-4 flex-row items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3"
              onPress={() => setShowPicker(true)}
            >
              <Text className="text-base text-gray-900">
                {formatDisplayDate(toISODate(expiry))}
              </Text>
              <Ionicons name="calendar" size={20} color="#16A34A" />
            </Pressable>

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

            <Text className="mb-1 font-medium text-gray-700">
              Notes (optional)
            </Text>
            <TextInput
              className="mb-4 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
              placeholder="e.g. Open on Friday"
              placeholderTextColor="#9CA3AF"
              value={notes}
              onChangeText={setNotes}
            />

            {error !== "" && (
              <Text className="mb-3 text-sm text-red-600">{error}</Text>
            )}

            <Pressable
              className="items-center rounded-2xl bg-green-600 py-4 active:bg-green-700"
              onPress={handleSubmit}
            >
              <Text className="text-base font-bold text-white">
                {submitLabel}
              </Text>
            </Pressable>

            {onDelete && (
              <Pressable
                className="mt-3 items-center rounded-2xl border border-red-200 bg-red-50 py-4 active:bg-red-100"
                onPress={onDelete}
              >
                <Text className="text-base font-bold text-red-600">
                  Delete item
                </Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}