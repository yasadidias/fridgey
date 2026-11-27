export type PantryCategory =
  | "Dairy"
  | "Vegetables"
  | "Fruits"
  | "Meat"
  | "Bakery"
  | "Drinks"
  | "Other"

export interface PantryItem {
  id: string
  userId: string
  name: string
  category: PantryCategory
  quantity: number
  unit: string
  expiryDate: string // format: YYYY-MM-DD
  notes: string
  createdAt: number
}

export type NewPantryItem = Omit<PantryItem, "id" | "createdAt">