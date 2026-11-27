import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    updateDoc,
    where
} from "firebase/firestore"
import { NewPantryItem, PantryItem } from "../types/pantry"
import { db } from "./firebase"

const COLLECTION = "pantryItems"
const itemsRef = collection(db, COLLECTION)

// CREATE
export const addPantryItem = async (item: NewPantryItem) => {
  const docRef = await addDoc(itemsRef, { ...item, createdAt: Date.now() })
  return docRef.id
}

// READ (all items of one user, soonest expiry first)
export const getPantryItems = async (userId: string): Promise<PantryItem[]> => {
  const q = query(itemsRef, where("userId", "==", userId))
  const snapshot = await getDocs(q)
  const items = snapshot.docs.map(
    (d) => ({ id: d.id, ...d.data() }) as PantryItem
  )
  return items.sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
}

// READ (one item)
export const getPantryItem = async (id: string): Promise<PantryItem | null> => {
  const snapshot = await getDoc(doc(db, COLLECTION, id))
  if (!snapshot.exists()) return null
  return { id: snapshot.id, ...snapshot.data() } as PantryItem
}

// UPDATE
export const updatePantryItem = async (
  id: string,
  data: Partial<NewPantryItem>
) => {
  await updateDoc(doc(db, COLLECTION, id), data)
}

// DELETE
export const deletePantryItem = async (id: string) => {
  await deleteDoc(doc(db, COLLECTION, id))
}