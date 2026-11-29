import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"
import { Pressable, Text, TextInput, TextInputProps, View } from "react-native"

type Props = TextInputProps & {
  label: string
  icon: keyof typeof Ionicons.glyphMap
}

export default function FormField({
  label,
  icon,
  secureTextEntry,
  ...props
}: Props) {
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(true)
  const isPassword = !!secureTextEntry

  return (
    <View className="mb-4">
      <Text className="mb-1 font-medium text-gray-700">{label}</Text>
      <View
        className={`flex-row items-center rounded-2xl border px-4 ${
          focused ? "border-green-600 bg-white" : "border-gray-200 bg-gray-50"
        }`}
      >
        <Ionicons
          name={icon}
          size={20}
          color={focused ? "#16A34A" : "#9CA3AF"}
        />
        <TextInput
          {...props}
          className="flex-1 px-3 py-3 text-base text-gray-900"
          placeholderTextColor="#9CA3AF"
          secureTextEntry={isPassword && hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {isPassword && (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="#9CA3AF"
            />
          </Pressable>
        )}
      </View>
    </View>
  )
}