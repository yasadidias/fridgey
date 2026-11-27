export type ExpiryStatus = "expired" | "soon" | "fresh"

// Date -> "YYYY-MM-DD"
export const toISODate = (date: Date): string => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

// "YYYY-MM-DD" -> Date
export const parseISODate = (iso: string): Date => {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, m - 1, d)
}

// How many days until expiry (negative = already expired)
export const getDaysLeft = (expiryDate: string): number => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiry = parseISODate(expiryDate)
  return Math.round((expiry.getTime() - today.getTime()) / 86400000)
}

export const getExpiryStatus = (expiryDate: string): ExpiryStatus => {
  const days = getDaysLeft(expiryDate)
  if (days < 0) return "expired"
  if (days <= 3) return "soon"
  return "fresh"
}

export const getExpiryLabel = (expiryDate: string): string => {
  const days = getDaysLeft(expiryDate)
  if (days < 0) {
    const ago = Math.abs(days)
    return `Expired ${ago} day${ago === 1 ? "" : "s"} ago`
  }
  if (days === 0) return "Expires today"
  if (days === 1) return "Expires tomorrow"
  return `${days} days left`
}

export const formatDisplayDate = (iso: string): string =>
  parseISODate(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  })