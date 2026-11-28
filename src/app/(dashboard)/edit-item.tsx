import { useLocalSearchParams, useRouter } from "expo-router"
import { Alert, Text, View } from "react-native"
import ItemForm from "../../components/ItemForm"
import { useLoader } from "../../hooks/useLoader"
import { usePantry } from "../../hooks/usePantry"

export default function EditItem() {
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { items, updateItem, removeItem } = usePantry()
  const { showLoader, hideLoader } = useLoader()

  const item = items.find((i) => i.id === id)

  if (!item) {
    return (
      <View className="flex-1 items-center justify-center bg-green-50">
        <Text className="text-gray-600">Item not found</Text>
      </View>
    )
  }

  const handleDelete = () => {
    Alert.alert("Delete item", `Remove "${item.name}" from your pantry?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            showLoader()
            await removeItem(item.id)
            router.back()
          } catch (e) {
            Alert.alert("Error", "Could not delete the item. Please try again.")
          } finally {
            hideLoader()
          }
        }
      }
    ])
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
      onDelete={handleDelete}
    />
  )
}