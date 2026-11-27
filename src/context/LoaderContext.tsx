import { createContext, ReactNode, useCallback, useMemo, useState } from "react"
import { ActivityIndicator, View } from "react-native"

interface LoaderContextType {
  isLoading: boolean
  showLoader: () => void
  hideLoader: () => void
}

export const LoaderContext = createContext<LoaderContextType | undefined>(
  undefined
)

export const LoaderProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false)

  const showLoader = useCallback(() => setIsLoading(true), [])
  const hideLoader = useCallback(() => setIsLoading(false), [])

  const value = useMemo(
    () => ({ isLoading, showLoader, hideLoader }),
    [isLoading, showLoader, hideLoader]
  )

  return (
    <LoaderContext.Provider value={value}>
      {children}

      {isLoading && (
        <View className="absolute inset-0 items-center justify-center bg-black/30">
          <View className="rounded-2xl bg-white p-6 shadow-lg">
            <ActivityIndicator size="large" color="#2E7D4F" />
          </View>
        </View>
      )}
    </LoaderContext.Provider>
  )
}