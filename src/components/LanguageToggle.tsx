import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, ViewStyle } from "react-native";

type Props = {
  language: string;
  loading?: boolean;
  onPress: () => void;
  /**
   * Extra tailwind/NativeWind classes to position the button.
   * Example: "absolute top-12 right-6"
   */
  containerClassName?: string;
  /**
   * Optional extra style for the container.
   */
  style?: ViewStyle;
};

export function LanguageToggle({
  language,
  loading,
  onPress,
  containerClassName = "",
  style,
}: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading}
      className={`bg-white rounded-full p-3 shadow-lg ${loading ? "opacity-50" : ""} ${containerClassName}`}
      style={style}
    >
      {loading ? (
        <ActivityIndicator color="#1A5CFF" size="small" />
      ) : (
        <Text className="text-[#1A5CFF] font-bold text-sm">
          {language === "en" ? "العربية" : "English"}
        </Text>
      )}
    </TouchableOpacity>
  );
}
