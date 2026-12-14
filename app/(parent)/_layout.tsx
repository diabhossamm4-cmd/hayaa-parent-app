    /**
 * Parent App Drawer Navigation (Matches LTR/RTL menu screenshots)
 * - Custom drawer UI (NOT DrawerItemList) so we fully control spacing + RTL mirroring
 * - drawerPosition flips (LTR left, RTL right)
 */

import { Ionicons } from "@expo/vector-icons";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { Drawer } from "expo-router/drawer";
import React, { useCallback, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Image, InteractionManager, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppSelector } from "../../src/store/hooks";
import { selectUser } from "../../src/store/slices/authSlice";
import { selectUnreadCount } from "../../src/store/slices/notificationsSlice";

function resolveImageUrl(image: string): string {
  const embedded = image.match(/\/storage\/(https?:\/\/.+)/);
  if (embedded) return embedded[1];
  if (image.startsWith("http")) return image;
  return `https://hayah-test.luxies-solutions.com${image}`;
}

const TEXT = "#000";
const SUB = "#6B7280";
const ICON = "#000";
// const DIVIDER = "#D1D5DB";

type DrawerRowItem = {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
};

function DrawerRow({
  item,
  isRTL,
  isActive,
  onPress,
  badge,
}: {
  item: DrawerRowItem;
  isRTL: boolean;
  isActive: boolean;
  onPress: () => void;
  badge?: number;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        flexDirection: isRTL ? "row-reverse" : "row",
        alignItems: "center",
        paddingHorizontal: 28,
        paddingVertical: 18, // 👈 big spacing like screenshot
        backgroundColor: "transparent",
      }}
    >
      <Ionicons
        name={item.icon}
        size={30}
        color={ICON}
        style={{
          marginRight: isRTL ? 0 : 26,
          marginLeft: isRTL ? 26 : 0,
        }}
      />

      <View
        style={{
          flex: 1,
          flexDirection: isRTL ? "row-reverse" : "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontSize: 22,
            color: TEXT,
            fontWeight: isActive ? "600" : "500",
            textAlign: isRTL ? "right" : "left",
            writingDirection: isRTL ? "rtl" : "ltr",
          }}
        >
          {item.label}
        </Text>

        {/* Optional badge (screenshot doesn’t show it — will only appear if you want it) */}
        {!!badge && badge > 0 ? (
          <View
            style={{
              minWidth: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: "#2563EB",
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 6,
              marginLeft: isRTL ? 0 : 12,
              marginRight: isRTL ? 12 : 0,
            }}
          >
            <Text style={{ color: "white", fontSize: 12, fontWeight: "800" }}>
              {badge}
            </Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

function CustomDrawerContent(props: any) {
  const { t, i18n } = useTranslation();
  const user = useAppSelector(selectUser);
  const unreadCount = useAppSelector(selectUnreadCount);
  
  // Prevent rapid navigation during animations
  const isNavigatingRef = useRef(false);

  const isRTL = i18n.language?.startsWith("ar");
  const activeRouteName = props.state?.routes?.[props.state.index]?.name;

  // Safe navigation handler that waits for animations to complete
  const handleNavigation = useCallback((screenName: string) => {
    if (isNavigatingRef.current) return;
    if (activeRouteName === screenName) {
      // Just close drawer if already on this screen
      props.navigation.closeDrawer();
      return;
    }
    
    isNavigatingRef.current = true;
    props.navigation.closeDrawer();
    
    // Wait for drawer close animation to complete before navigating
    // Using a longer delay chain to prevent Scheduler crashes
    InteractionManager.runAfterInteractions(() => {
      // Double requestAnimationFrame ensures paint is complete
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // Small additional delay to ensure all pending UI transactions complete
          setTimeout(() => {
            props.navigation.navigate(screenName);
            // Reset flag after a longer delay to prevent race conditions
            setTimeout(() => {
              isNavigatingRef.current = false;
            }, 200);
          }, 50);
        });
      });
    });
  }, [activeRouteName, props.navigation]);

  const items: DrawerRowItem[] = useMemo(
    () => [
      {
        name: "home",
        icon: "home-outline",
        label: t("parent.navigation.home") || (isRTL ? "الرئيسية" : "Home"),
      },
      {
        name: "my-requests",
        icon: "document-text-outline",
        label:
          t("parent.navigation.sessionRequests") ||
          (isRTL ? "طلب جلسة" : "Session Requests"),
      },
      {
        name: "payments",
        icon: "logo-usd",
        label:
          t("parent.navigation.payments") || (isRTL ? "المدفوعات" : "Payments"),
      },
      {
        name: "progress",
        icon: "ribbon-outline",
        label:
          t("parent.navigation.progress") ||
          (isRTL ? "تتبع التقدم" : "Progress Tracking"),
      },
      // {
      //   name: "ratings",
      //   icon: "bookmark-outline",
      //   label:
      //     t("parent.navigation.ratings") || (isRTL ? "التقييمات" : "Ratings"),
      // },
      {
        name: "profile",
        icon: "person-outline",
        label:
          t("parent.navigation.profile") ||
          (isRTL ? "الحساب التعريفي" : "Profile"),
      },
      {
        name: "invitations",
        icon: "paper-plane-outline",
        label:
          t("parent.navigation.invitations") ||
          (isRTL ? "الدعوات" : "Invitations"),
      },
      {
        name: "notifications",
        icon: "notifications-outline",
        label:
          t("parent.navigation.notifications") ||
          (isRTL ? "الإشعارات" : "Notifications"),
      },
    ],
    [t, isRTL]
  );

  const displayName = useMemo(() => {
    const pickLang = (val: any) =>
      typeof val === "object"
        ? val?.en != null ? val.en : val?.ar
        : val;

    const nameFromUser = pickLang(user?.name);
    if (nameFromUser) return nameFromUser as string;

    const first = pickLang(user?.first_name);
    const last = pickLang(user?.last_name);
    const full = `${first || ""} ${last || ""}`.trim();
    if (full) return full;

    return user?.email || "";
  }, [user]);
  const roleLabel =
    t("parent.drawer.role") || (isRTL ? "والد هالة" : "Hala’s Parent");

  return (
        <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: '#fff' }}>
    
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{ paddingTop: 0, backgroundColor: "#fff" }}
      showsVerticalScrollIndicator={false}
    >
      {/* ===== Profile Header (mirrors) ===== */}
      <View
      className="flex-row "
        style={{
          paddingHorizontal: 20,
          paddingTop: 34,
          paddingBottom: 12,
          alignItems: isRTL ? "flex-end" : "flex-start",
        }}
      >
        {user?.image ? (
          <Image
            source={{ uri: resolveImageUrl(user.image) }}
            style={{
              width: 74,
              height: 74,
              borderRadius: 37,
              backgroundColor: "#E5E7EB",
            }}
          />
        ) : (
          <View
            style={{
              width: 74,
              height: 74,
              borderRadius: 37,
              backgroundColor: "#2563EB",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white", fontSize: 28, fontWeight: "bold" }}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}


        <Text
          style={{
            marginLeft: 14,
            marginTop: 20,
            marginBottom: 20,
            flex: 1,
            fontSize: 22,
            color: TEXT,
            fontWeight: "400",
            textAlign: isRTL ? "right" : "left",
            writingDirection: isRTL ? "rtl" : "ltr",
          }}
        >
          {displayName}
        </Text>

        <Text
          style={{
            marginTop: 8,
            fontSize: 22,
            color: SUB,
            fontWeight: "400",
            textAlign: isRTL ? "right" : "left",
            writingDirection: isRTL ? "rtl" : "ltr",
          }}
        >
          {/* {roleLabel} */}
        </Text>
      </View>

      <View style={{ height: 1, width: "100%", backgroundColor: '#000' }} />

      {/* ===== Menu Items ===== */}
      <View style={{ paddingTop: 18 }}>
        {items.map((item) => (
          <DrawerRow
            key={item.name}
            item={item}
            isRTL={isRTL}
            isActive={activeRouteName === item.name}
            badge={item.name === "notifications" ? unreadCount : undefined} // remove if you don’t want
            onPress={() => handleNavigation(item.name)}
          />
        ))}
      </View>
    </DrawerContentScrollView>
    </SafeAreaView>
  );
}

export default function ParentLayout() {
  const { i18n } = useTranslation();
  const isRTL = i18n.language?.startsWith("ar");

  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "front",
        drawerPosition: isRTL ? "right" : "left",
        drawerStyle: { backgroundColor: "#fff", width: 310 },
        overlayColor: "rgba(0,0,0,0.65)", // dark overlay like screenshots
        // Reduce animation complexity to prevent reanimated race conditions
        swipeEdgeWidth: 50,
        swipeMinDistance: 10,
        lazy: true, // Don't render screens until they're visited
        // sceneContainerStyle: { backgroundColor: "#fff" },
      }}
    >
      {/* Visible screens */}
      <Drawer.Screen name="home" />
      <Drawer.Screen name="my-requests" />
      <Drawer.Screen name="session-requests" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen name="payments" />
      <Drawer.Screen name="progress" />
      {/* <Drawer.Screen name="ratings" /> */}
      <Drawer.Screen name="profile" />
      <Drawer.Screen name="invitations" />
      <Drawer.Screen name="notifications" />

      {/* Hidden screens (keep them, but they won't show in our custom list anyway) */}
      <Drawer.Screen name="families" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen name="children" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen name="add-child" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen name="add-family" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen name="add-rating" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen
        name="session-request-create"
        options={{ drawerItemStyle: { display: "none" } }}
      />
    </Drawer>
  );
}
