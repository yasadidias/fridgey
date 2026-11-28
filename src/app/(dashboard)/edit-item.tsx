import { useLocalSearchParams, useRouter } from "expo-router"
import { Text, View } from "react-native"
import ItemForm from "../../components/ItemForm"
import { usePantry } from "../../hooks/usePantry"

export default function EditItem() {
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { items, updateItem } = usePantry()

  const item = items.find((i) => i.id === id)

  if (!item) {
    return (
      <View className="flex-1 items-center justify-center bg-green-50">
        <Text className="text-gray-600">Item not found</Text>
      </View>
    )
  }

  return (
    <ItemForm
      title="Edit item"
      submitLabel="Save changes"
      initialValues={{
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        unit: item.unit,
        expiryDate: item.expiryDate,
        notes: item.notes
      }}
      onSubmit={async (values) => {
        await updateItem(item.id, values)
        router.back()
      }}
    />
  )
}