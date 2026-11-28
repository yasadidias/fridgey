import { useRouter } from "expo-router"
import ItemForm from "../../components/ItemForm"
import { useAuth } from "../../hooks/useAuth"
import { usePantry } from "../../hooks/usePantry"

export default function AddItem() {
  const router = useRouter()
  const { user } = useAuth()
  const { addItem } = usePantry()

  return (
    <ItemForm
      title="Add item"
      submitLabel="Save item"
      onSubmit={async (values) => {
        if (!user) return
        await addItem({ userId: user.uid, ...values })
        router.back()
      }}
    />
  )
}