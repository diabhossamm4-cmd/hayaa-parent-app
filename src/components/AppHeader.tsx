import React, { ReactNode } from "react";
import { View, TouchableOpacity, Text, StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  isRTL: boolean;
  isSmallScreen: boolean;
  paddingHorizontal: number;
  fontSize: { xs: number; sm?: number; base?: number; lg?: number };
  iconSize: { lg: number };
  onMenuPress: () => void;
  onBellPress: () => void;
  centerContent?: ReactNode;
  style?: StyleProp<ViewStyle>;
  unreadCount?: number;
};

/**
 * Reusable app header: bell, greeting center, logo, menu — matches design with RTL/LTR.
 */
export const AppHeader: React.FC<Props> = ({
  isRTL,
  isSmallScreen,
  paddingHorizontal,
  fontSize,
  iconSize,
  onMenuPress,
  onBellPress,
  centerContent,
  style,
  unreadCount = 0,
}) => {
  // Order items based on language
  const renderOrder = isRTL
    ? ["bell", "center", "logo", "menu"]
    : ["menu", "logo", "center", "bell"];
  const iconSizeBox = 44;
  const iconPadding = 2;
  const gap = isSmallScreen ? 6 : 10;

  return (
    <View
      style={[
        {
          alignItems: "center",
          paddingHorizontal,
          paddingTop: isSmallScreen ? 4 : 10,
          paddingBottom: isSmallScreen ? 6 : 10,
          backgroundColor: "#fff",
        },
        style,
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {renderOrder.map((slot) => {
          if (slot === "menu") {
            return (
              <TouchableOpacity
                key="menu"
                onPress={onMenuPress}
                style={{
                  height: iconSizeBox,
                  width: iconSizeBox,
                  alignItems: "center",
                  justifyContent: "center",
                  padding: iconPadding,
                }}
              >
                <Ionicons name="menu" size={iconSize.lg} color="#111827" />
              </TouchableOpacity>
            );
          }

          if (slot === "bell") {
            return (
              <TouchableOpacity
                key="bell"
                onPress={onBellPress}
                style={{
                  height: iconSizeBox,
                  width: iconSizeBox,
                  alignItems: "center",
                  justifyContent: "center",
                  padding: iconPadding,
                }}
              >
                <View style={{ position: "relative" }}>
                  <Ionicons name="notifications-outline" size={iconSize.lg} color="#111827" />
                  {unreadCount > 0 && (
                    <View style={{
                      position: "absolute",
                      top: -4,
                      right: -4,
                      backgroundColor: "#2563EB",
                      borderRadius: 8,
                      minWidth: 16,
                      height: 16,
                      alignItems: "center",
                      justifyContent: "center",
                      paddingHorizontal: 3,
                    }}>
                      <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          }

          if (slot === "logo") {
            return (
              <View
                key="logo"
                style={{
                  alignItems: "flex-start",
                  marginHorizontal: gap,
                }}
              >
                <Text
                  style={{
                    fontSize: isSmallScreen ? 22 : 26,
                    fontWeight: "800",
                    color: "#2563EB",
                    letterSpacing: 0.5,
                  }}
                >
                  HAYAH
                </Text>
                <Text style={{ fontSize: fontSize.sm, color: "#9CA3AF", marginTop: -2 ,fontWeight: "300"}}>
                  Sporting Academy
                </Text>
              </View>
            );
          }

          // center
          return (
            <View
              key="center"
              style={{
                flex: 1,
                paddingHorizontal: gap,
                alignItems: isRTL ? "flex-end" : "flex-start",
                justifyContent: "center",
              }}
            >
              {centerContent}
            </View>
          );
        })}
      </View>
    </View>
  );
};
