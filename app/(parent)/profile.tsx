/**
 * Profile Screen - Matching Figma Design
 */

import { Feather, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LanguageToggle } from "../../src/components/LanguageToggle";
import { ChangePasswordCard } from "../../src/components/profile/ChangePasswordCard";
import { EditProfileCard } from "../../src/components/profile/EditProfileCard";
import { useResponsive } from "../../src/hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import { getProfile, logout, selectUser } from "../../src/store/slices/authSlice";
import { changeLanguage } from "../../src/locales/i18n.config";
import { fetchChildren, fetchMoreChildren, selectChildren, selectChildrenCurrentPage, selectChildrenLastPage, selectChildrenLoadingMore, selectParentLoading } from "../../src/store/slices/parentSlice";

function resolveImageUrl(image: string): string {
  const embedded = image.match(/\/storage\/(https?:\/\/.+)/);
  if (embedded) return embedded[1];
  if (image.startsWith("http")) return image;
  return `https://hayah-test.luxies-solutions.com${image}`;
}

// Child type from API
interface Child {
  id: string;
  first_name?: string | { ar?: string; en?: string };
  last_name?: string | { ar?: string; en?: string };
  name?: string;
  gender?: string;
  birth_date?: string;
  skill_level?: string;
  age?: number;
}

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isSmallScreen, padding, fontSize, iconSize, cardBorderRadius } = useResponsive();
  
  // Ref to track if component is mounted
  const isMountedRef = useRef(true);
  
  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // RTL Support
  const isRTL = i18n.language?.startsWith("ar");
  const dirRow = { flexDirection: isRTL ? "row-reverse" as const : "row" as const };
  const alignText = { textAlign: isRTL ? "right" as const : "left" as const };
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);

  // States
  const [refreshing, setRefreshing] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  // Selectors
  const user = useAppSelector(selectUser);
  const children = useAppSelector(selectChildren) as Child[];
  const loadingChildren = useAppSelector(selectParentLoading);
  const isLoadingMoreChildren = useAppSelector(selectChildrenLoadingMore);
  const childrenCurrentPage = useAppSelector(selectChildrenCurrentPage);
  const childrenLastPage = useAppSelector(selectChildrenLastPage);
  const hasMoreChildren = childrenCurrentPage < childrenLastPage;

  const handleLoadMoreChildren = () => {
    if (!isLoadingMoreChildren && hasMoreChildren) {
      dispatch(fetchMoreChildren(childrenCurrentPage + 1));
    }
  };


  // Load children on mount
  useEffect(() => {
    dispatch(fetchChildren(undefined));
  }, [dispatch]);

  // Handle refresh - calls real API
  const handleRefresh = async () => {
    if (!isMountedRef.current) return;
    setRefreshing(true);
    try {
      await Promise.all([
        dispatch(getProfile()).unwrap(),
        dispatch(fetchChildren(undefined)).unwrap(),
      ]);
    } catch (error) {
      console.error("Failed to refresh profile:", error);
    } finally {
      if (isMountedRef.current) {
        setRefreshing(false);
      }
    }
  };

  // Get child name based on language
  const getChildName = (child: Child): string => {
    if (child.name) return child.name;
    
    const firstName = typeof child.first_name === 'object' 
      ? (isRTL ? child.first_name?.ar : child.first_name?.en) || child.first_name?.en || child.first_name?.ar
      : child.first_name || '';
    
    const lastName = typeof child.last_name === 'object'
      ? (isRTL ? child.last_name?.ar : child.last_name?.en) || child.last_name?.en || child.last_name?.ar
      : child.last_name || '';
    
    return `${firstName} ${lastName}`.trim() || t("profile.unknownChild");
  };

  // Calculate age from birth date
  const calculateAge = (birthDate?: string): number | null => {
    if (!birthDate) return null;
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Render child card
  const renderChildCard = (child: Child) => {
    const childName = getChildName(child);
    const age = child.age || calculateAge(child.birth_date);
    const level = child.skill_level || t("profile.beginnerLevel");
    
    return (
      <TouchableOpacity
        key={child.id}
        style={{
          backgroundColor: "#fff",
          borderRadius: cardBorderRadius,
          borderWidth: 1,
          borderColor: "#e5e7eb",
          padding: isSmallScreen ? 12 : 16,
          marginBottom: isSmallScreen ? 10 : 12,
        }}
        onPress={() => {/* Navigate to child details */}}
      >
        <View style={[{ alignItems: "center", gap: isSmallScreen ? 10 : 12 }, dirRow]}>
          {/* Avatar */}
          <View
            style={{
              width: isSmallScreen ? 44 : 52,
              height: isSmallScreen ? 44 : 52,
              borderRadius: isSmallScreen ? 22 : 26,
              backgroundColor: "#2563EB",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#fff", fontSize: fontSize.lg, fontWeight: "bold" }}>
              {childName.charAt(0)}
            </Text>
          </View>

          {/* Info */}
          <View style={{ flex: 1 }}>
            <Text style={[{ fontSize: fontSize.base, fontWeight: "600", color: "#111827", marginBottom: 4 }, alignText]}>
              {childName}
            </Text>
            <Text style={[{ fontSize: fontSize.sm, color: "#6b7280" }, alignText]}>
              {age ? `${t("profile.age")}: ${age}  •  ` : ""}{level}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* Header */}
      <View
        style={[
          {
            alignItems: "center",
            paddingHorizontal: padding.horizontal,
            paddingVertical: isSmallScreen ? 12 : 16,
            borderBottomWidth: 1,
            borderBottomColor: "#f3f4f6",
          },
          dirRow,
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            width: isSmallScreen ? 36 : 40,
            height: isSmallScreen ? 36 : 40,
            borderRadius: isSmallScreen ? 18 : 20,
            borderWidth: 1,
            borderColor: "#2563EB",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Ionicons
            name={isRTL ? "chevron-forward" : "chevron-back"}
            size={iconSize.md}
            color="#2563EB"
          />
        </TouchableOpacity>
        <Text
          style={{
            flex: 1,
            fontSize: fontSize.lg,
            fontWeight: "600",
            color: "#111827",
            textAlign: "center",
          }}
        >
          {t("profile.title")}
        </Text>
        <View style={{ width: isSmallScreen ? 36 : 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: isSmallScreen ? 20 : 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Profile Card */}
        <View
          style={{
            backgroundColor: "#fff",
            marginHorizontal: padding.horizontal,
            marginTop: isSmallScreen ? 16 : 20,
            borderRadius: cardBorderRadius,
            borderWidth: 1,
            borderColor: "#e5e7eb",
            padding: isSmallScreen ? 20 : 24,
            alignItems: "center",
          }}
        >
           <LanguageToggle
          language={i18n.language}
          loading={isChangingLanguage}
          onPress={async () => {
            if (isChangingLanguage) return;
            setIsChangingLanguage(true);
            try {
              const newLang = i18n.language === "ar" ? "en" : "ar";
              await changeLanguage(newLang);
            } catch (e) {
              console.error("Toggle language error:", e);
            } finally {
              setIsChangingLanguage(false);
            }
          }}
          containerClassName=""
          style={{ marginRight: isRTL ? 220 : 0, marginLeft: isRTL ? 0 : 220 }}
        />
          {/* Profile Picture */}
          <View
            style={{
              width: isSmallScreen ? 80 : 100,
              height: isSmallScreen ? 80 : 100,
              borderRadius: isSmallScreen ? 40 : 50,
              borderWidth: 3,
              borderColor: "#2563EB",
              overflow: "hidden",
              backgroundColor: "#e5e7eb",
              marginBottom: isSmallScreen ? 12 : 16,
            }}
          >
            {user?.image ? (
              <Image
                source={{ uri: resolveImageUrl(user.image) }}
                style={{ width: "100%", height: "100%" }}
              />
            ) : user?.name ? (
              <View style={{ width: "100%", height: "100%", alignItems: "center", justifyContent: "center", backgroundColor: "#2563EB" }}>
                <Text style={{ color: "white", fontSize: 36, fontWeight: "bold" }}>
                  {(typeof user.name === "object"
                    ? (isRTL ? user.name?.ar || user.name?.en : user.name?.en || user.name?.ar)
                    : user.name)?.charAt(0).toUpperCase()}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Name */}
          <Text
            style={{
              fontSize: fontSize.lg,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 4,
            }}
          >
            {typeof user?.name === "object"
              ? (isRTL ? user?.name?.ar ?? user?.name?.en : user?.name?.en ?? user?.name?.ar)
              : user?.name}
          </Text>

          {/* Email */}
          <Text
            style={{
              fontSize: fontSize.sm,
              color: "#6b7280",
              marginBottom: isSmallScreen ? 16 : 20,
            }}
          >
            {user?.email || "Ahmed_Mohamed@gmail.com"}
          </Text>

          {/* Edit Details Button */}
          <TouchableOpacity
            style={{
              backgroundColor: "#2563EB",
              borderRadius: isSmallScreen ? 8 : 10,
              paddingVertical: isSmallScreen ? 10 : 12,
              paddingHorizontal: isSmallScreen ? 24 : 32,
            }}
            onPress={() => setShowEditProfile(true)}
          >
            <Text style={{ color: "#fff", fontWeight: "600", fontSize: fontSize.sm }}>
              {t("profile.editDetails")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Logout + Change Password buttons */}
        <View style={[{ paddingHorizontal: padding.horizontal, marginTop: isSmallScreen ? 16 : 20, gap: isSmallScreen ? 10 : 12 }, dirRow]}>
          <TouchableOpacity
            style={{ flex: 1, borderWidth: 1, borderColor: '#ef4444', borderRadius: cardBorderRadius, paddingVertical: isSmallScreen ? 14 : 16, alignItems: 'center' }}
            onPress={async () => { await dispatch(logout()); }}
          >
            <Text style={{ color: '#ef4444', fontWeight: '600', fontSize: fontSize.base }}>
              {t("auth.logout")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ flex: 1, borderWidth: 1, borderColor: '#2563EB', borderRadius: cardBorderRadius, paddingVertical: isSmallScreen ? 14 : 16, alignItems: 'center' }}
            onPress={() => setShowChangePassword(true)}
          >
            <Text style={{ color: '#2563EB', fontWeight: '600', fontSize: fontSize.base }}>
              {t("profile.changePassword")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Phone Row */}
        <View
          style={{
            marginHorizontal: padding.horizontal,
            marginTop: isSmallScreen ? 16 : 20,
            backgroundColor: "#fff",
            borderRadius: cardBorderRadius,
            borderWidth: 1,
            borderColor: "#e5e7eb",
            paddingVertical: isSmallScreen ? 14 : 16,
            paddingHorizontal: isSmallScreen ? 14 : 16,
          }}
        >
          <View style={[{ alignItems: "center", gap: isSmallScreen ? 10 : 12 }, dirRow]}>
            <View
              style={{
                width: isSmallScreen ? 36 : 40,
                height: isSmallScreen ? 36 : 40,
                borderRadius: isSmallScreen ? 18 : 20,
                backgroundColor: "#f3f4f6",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Feather name="phone" size={iconSize.md} color="#6b7280" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[{ fontSize: fontSize.xs, color: "#9ca3af", marginBottom: 2 }, alignText]}>
                {t("profile.phone")}
              </Text>
              <Text style={[{ fontSize: fontSize.base, color: "#111827" }, alignText]}>
                {user?.phone }
              </Text>
            </View>
          </View>
        </View>

        {/* Location Row */}
        {/* <View
          style={{
            marginHorizontal: padding.horizontal,
            marginTop: isSmallScreen ? 10 : 12,
            backgroundColor: "#fff",
            borderRadius: cardBorderRadius,
            borderWidth: 1,
            borderColor: "#e5e7eb",
            paddingVertical: isSmallScreen ? 14 : 16,
            paddingHorizontal: isSmallScreen ? 14 : 16,
          }}
        >
          <View style={[{ alignItems: "center", gap: isSmallScreen ? 10 : 12 }, dirRow]}>
            <View
              style={{
                width: isSmallScreen ? 36 : 40,
                height: isSmallScreen ? 36 : 40,
                borderRadius: isSmallScreen ? 18 : 20,
                backgroundColor: "#f3f4f6",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Ionicons name="location-outline" size={iconSize.md} color="#6b7280" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[{ fontSize: fontSize.xs, color: "#9ca3af", marginBottom: 2 }, alignText]}>
                {t("profile.location")}
              </Text>
              <Text style={[{ fontSize: fontSize.base, color: "#111827" }, alignText]}>
                {user?.location }
              </Text>
            </View>
          </View>
        </View> */}

        {/* Add Child Card */}
        <TouchableOpacity
          style={{
            marginHorizontal: padding.horizontal,
            marginTop: isSmallScreen ? 20 : 24,
            paddingVertical: isSmallScreen ? 20 : 24,
            paddingHorizontal: isSmallScreen ? 16 : 20,
            borderWidth: 1,
            borderColor: "#d1d5db",
            borderRadius: cardBorderRadius,
            borderStyle: "dashed",
            backgroundColor: "#fff",
          }}
          onPress={() => router.push("/(parent)/add-child")}
        >
          <View style={[{ alignItems: "center" }, dirRow]}>
            {/* Plus Icon */}
            <View
              style={{
                width: isSmallScreen ? 48 : 56,
                height: isSmallScreen ? 48 : 56,
                borderRadius: isSmallScreen ? 24 : 28,
                backgroundColor: "#2563EB",
                justifyContent: "center",
                alignItems: "center",
                [isRTL ? "marginLeft" : "marginRight"]: isSmallScreen ? 12 : 16,
              }}
            >
              <Ionicons name="add" size={iconSize.lg} color="#fff" />
            </View>

            {/* Text */}
            <View style={{ flex: 1 }}>
              <Text style={[{ fontSize: fontSize.base, fontWeight: "600", color: "#111827", marginBottom: 4 }, alignText]}>
                {t("profile.addChild")}
              </Text>
              <Text style={[{ fontSize: fontSize.sm, color: "#6b7280" }, alignText]}>
                {t("profile.addChildDescription")}
              </Text>
            </View>

            {/* Chevron */}
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={iconSize.md}
              color="#9ca3af"
            />
          </View>
        </TouchableOpacity>

        {/* Children Section */}
        <View style={{ marginHorizontal: padding.horizontal, marginTop: isSmallScreen ? 24 : 32 }}>
          <Text style={[{ fontSize: fontSize.base, fontWeight: "600", color: "#111827", marginBottom: isSmallScreen ? 12 : 16 }, alignText]}>
            {t("profile.children")}
          </Text>

          {/* Children List */}
          {loadingChildren && children.length === 0 ? (
            <View style={{ alignItems: "center", paddingVertical: 20 }}>
              <ActivityIndicator size="small" color="#2563EB" />
            </View>
          ) : children.length > 0 ? (
            <>
              {children.map(renderChildCard)}
              {hasMoreChildren && (
                <TouchableOpacity
                  onPress={handleLoadMoreChildren}
                  disabled={isLoadingMoreChildren}
                  style={{
                    marginTop: 8,
                    paddingVertical: 12,
                    alignItems: "center",
                    borderWidth: 1.5,
                    borderColor: "#2563EB",
                    borderRadius: 12,
                    backgroundColor: "#fff",
                  }}
                >
                  {isLoadingMoreChildren ? (
                    <ActivityIndicator size="small" color="#2563EB" />
                  ) : (
                    <Text style={{ color: "#2563EB", fontWeight: "700", fontSize: fontSize.sm }}>
                      {isRTL ? "تحميل المزيد" : "Load More"}
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </>
          ) : (
            <View style={{ alignItems: "center", paddingVertical: 20 }}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("profile.noChildren")}
              </Text>
            </View>
          )}
        </View>


        {/* View Sessions Button */}
        <View style={{ paddingHorizontal: padding.horizontal, marginTop: isSmallScreen ? 16 : 24 }}>
          <TouchableOpacity
            style={{
              backgroundColor: "#2563EB",
              borderRadius: cardBorderRadius,
              paddingVertical: isSmallScreen ? 14 : 16,
              alignItems: "center",
            }}
            onPress={() => router.push("/(parent)/progress")}
          >
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: fontSize.base }}>
              {t("profile.viewSessions")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modals */}
      <EditProfileCard visible={showEditProfile} onClose={() => setShowEditProfile(false)} />
      <ChangePasswordCard visible={showChangePassword} onClose={() => setShowChangePassword(false)} />
    </SafeAreaView>
  );
}
