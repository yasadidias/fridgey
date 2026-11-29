import { PantryCategory } from "../types/pantry"

// Open Food Facts: free, open database of food products
// Docs: https://openfoodfacts.github.io/openfoodfacts-server/api/
const BASE_URL = "https://world.openfoodfacts.org/api/v2/product"

export interface ScannedProduct {
  barcode: string
  name: string
  category: PantryCategory
}

// Words found in Open Food Facts category tags -> our pantry categories.
// The order matters: the first matching category wins.
const CATEGORY_KEYWORDS: { category: PantryCategory; words: string[] }[] = [
  {
    category: "Dairy",
    words: ["dairies", "milk", "cheese", "yogurt", "yoghurt", "butter", "cream"]
  },
  {
    category: "Drinks",
    words: ["beverages", "drinks", "juices", "waters", "sodas", "teas", "coffees"]
  },
  {
    category: "Meat",
    words: ["meats", "poultry", "fishes", "seafood", "sausages", "chicken"]
  },
  {
    category: "Bakery",
    words: ["breads", "bakery", "cakes", "biscuits", "pastries", "cookies"]
  },
  { category: "Fruits", words: ["fruits"] },
  { category: "Vegetables", words: ["vegetables"] }
]

const guessCategory = (tags: string[] = []): PantryCategory => {
  const text = tags.join(" ").toLowerCase()
  const match = CATEGORY_KEYWORDS.find(({ words }) =>
    words.some((word) => text.includes(word))
  )
  return match ? match.category : "Other"
}

/**
 * Looks up a product by its barcode.
 * Returns null when the product is not in the database.
 * Throws when the network request fails.
 */
export const fetchProductByBarcode = async (
  barcode: string
): Promise<ScannedProduct | null> => {
  const code = barcode.replace(/\D/g, "")
  if (!code) return null

  // Stop waiting after 10 seconds
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)

  try {
    const response = await fetch(
      `${BASE_URL}/${code}.json?fields=product_name,brands,categories_tags`,
      {
        headers: {
          "User-Agent": "Fridgey/1.0 (https://github.com/yasadidias/fridgey)"
        },
        signal: controller.signal
      }
    )

    if (response.status === 404) return null
    if (!response.ok) throw new Error(`Request failed (${response.status})`)

    const data = await response.json()
    if (data.status !== 1 || !data.product) return null

    const product = data.product
    const productName: string = (product.product_name ?? "").trim()
    const brand: string = (product.brands ?? "").split(",")[0].trim()

    // Add the brand in front of the name if the name does not contain it
    let name = productName
    if (brand && !productName.toLowerCase().includes(brand.toLowerCase())) {
      name = `${brand} ${productName}`.trim()
    }
    if (!name) return null

    return {
      barcode: code,
      name,
      category: guessCategory(product.categories_tags)
    }
  } finally {
    clearTimeout(timer)
  }
}