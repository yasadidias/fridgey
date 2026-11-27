import { onAuthStateChanged, User } from "firebase/auth"
import { createContext, ReactNode, useEffect, useMemo, useState } from "react"
import { auth } from "../services/firebase"

interface AuthContextType {
  user: User | null
  initializing: boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setInitializing(false)
    })
    return unsubscribe
  }, [])

  const value = useMemo(() => ({ user, initializing }), [user, initializing])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}