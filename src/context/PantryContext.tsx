import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react"
import { useAuth } from "../hooks/useAuth"
import { rescheduleExpiryReminders } from "../services/notification.service"
import {
  addPantryItem,
  deletePantryItem,
  getPantryItems,
  updatePantryItem
} from "../services/pantry.service"
import { NewPantryItem, PantryItem } from "../types/pantry"

interface PantryContextType {
  items: PantryItem[]
  loading: boolean
  refreshItems: () => Promise<void>
  addItem: (item: NewPantryItem) => Promise<void>
  updateItem: (id: string, data: Partial<NewPantryItem>) => Promise<void>
  removeItem: (id: string) => Promise<void>
}

export const PantryContext = createContext<PantryContextType | undefined>(
  undefined
)

export const PantryProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth()
  const uid = user?.uid
  const [items, setItems] = useState<PantryItem[]>([])
  const [loading, setLoading] = useState(true)

  const refreshItems = useCallback(async () => {
    if (!uid) {
      setItems([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      const data = await getPantryItems(uid)
      setItems(data)
    } catch (e) {
      console.error("Failed to load pantry items", e)
    } finally {
      setLoading(false)
    }
  }, [uid])

  useEffect(() => {
    refreshItems()
  }, [refreshItems])

  // Whenever the items change, schedule fresh expiry reminders
  useEffect(() => {
    if (loading) return
    rescheduleExpiryReminders(items).catch((e) =>
      console.warn("Could not schedule reminders", e)
    )
  }, [items, loading])

  const addItem = useCallback(
    async (item: NewPantryItem) => {
      await addPantryItem(item)
      await refreshItems()
    },
    [refreshItems]
  )

  const updateItem = useCallback(
    async (id: string, data: Partial<NewPantryItem>) => {
      await updatePantryItem(id, data)
      await refreshItems()
    },
    [refreshItems]
  )

  const removeItem = useCallback(async (id: string) => {
    await deletePantryItem(id)
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const value = useMemo(
    () => ({ items, loading, refreshItems, addItem, updateItem, removeItem }),
    [items, loading, refreshItems, addItem, updateItem, removeItem]
  )

  return (
    <PantryContext.Provider value={value}>{children}</PantryContext.Provider>
  )
}