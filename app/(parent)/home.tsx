/**
 * Parent Home Screen (Matches LTR/RTL screenshots)
 */

import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  ImageBackground,
  Linking,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "../../src/hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import { fetchUpcomingSessions, fetchSessionRequests, fetchMoreSessionRequests, selectUpcomingSessions, selectUpcomingSessionsLoading, selectRequests, selectRequestsCurrentPage, selectRequestsLastPage, selectRequestsLoadingMore } from "../../src/store/slices/requestsSlice";
import { fetchNotifications, selectUnreadCount } from "../../src/store/slices/notificationsSlice";
import { AppHeader } from "../../src/components/AppHeader";

type Session = {
  id: string;
  type_en: string;
  type_ar: string;
  childName_en: string;
  childName_ar: string;
  location_en: string;
  location_ar: string;
  trainerName_en: string;
  trainerName_ar: string;
  dateLabel_en: string;
  dateLabel_ar: string;
  phone: string;
  timeIso: string;
  durationMins: number;
  requestedDate: string;
};

const BLUE = "#2563EB";
const GRAY_BORDER = "#9CA3AF";
const LIGHT_GRAY = "#D1D5DB";

// Format "15:00:00" → "3:00 PM"
const formatTime = (hhmm: string): string => {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
};

// Helper function to format SessionRequest (from requestsSlice) to Session type
const formatSessionFromRequest = (request: any): Session | null => {
  if (!request) return null;

  const childName = request.childName || "Child";
  const trainerName = request.trainerName || "Trainer";

  // Build date label: "Tomorrow, 3:00–6:00 PM" style
  const buildDateLabel = (locale: string, isAr: boolean): string => {
    if (!request.requestedDate) return isAr ? "لم يحدد بعد" : "TBD";
    const d = new Date(request.requestedDate + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.round((d.getTime() - today.getTime()) / 86400000);

    let dayLabel: string;
    if (diffDays === 0) {
      dayLabel = isAr ? "اليوم" : "Today";
    } else if (diffDays === 1) {
      dayLabel = isAr ? "غداً" : "Tomorrow";
    } else {
      dayLabel = d.toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" });
    }

    const timeFrom = request.requestedTime ? formatTime(request.requestedTime) : "";
    // Calculate end time from duration
    const endTime = (() => {
      if (!request.requestedTime || !request.duration) return "";
      const [h, m] = request.requestedTime.split(":").map(Number);
      const totalMins = h * 60 + m + (request.duration || 60);
      const eh = Math.floor(totalMins / 60) % 24;
      const em = totalMins % 60;
      return formatTime(`${String(eh).padStart(2, "0")}:${String(em).padStart(2, "0")}:00`);
    })();

    if (timeFrom && endTime) return `${dayLabel}, ${timeFrom}–${endTime}`;
    if (timeFrom) return `${dayLabel}, ${timeFrom}`;
    return dayLabel;
  };

  return {
    id: String(request.id),
    type_en: "Private Session",
    type_ar: "جلسة خاصة",
    childName_en: childName,
    childName_ar: childName,
    location_en: typeof request.location === "object" ? request.location?.en || "Main Gym" : request.location || "Main Gym",
    location_ar: typeof request.location === "object" ? request.location?.ar || "الصالة الرئيسية" : request.location || "الصالة الرئيسية",
    trainerName_en: trainerName,
    trainerName_ar: trainerName,
    dateLabel_en: buildDateLabel("en-US", false),
    dateLabel_ar: buildDateLabel("ar-EG", true),
    phone: request.trainerPhone || "+966500000000",
    timeIso: request.requestedTime || "",
    durationMins: request.duration || 60,
    requestedDate: request.requestedDate || "",
  };
};

function ShadowCard({ children, borderRadius = 18 }: { children: React.ReactNode; borderRadius?: number }) {
  return (
    <View
      style={{
        borderWidth: 2,
        borderColor: BLUE,
        borderRadius,
        backgroundColor: "#fff",
        shadowColor: BLUE,
        shadowOpacity: 0.18,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
        overflow: "hidden",
      }}
    >
      {children}
    </View>
  );
}

export default function ParentHomeScreen() {
  const { i18n } = useTranslation();
  const router = useRouter();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const responsive = useResponsive();
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showAllRequests, setShowAllRequests] = useState(false);

  const rawRequests = useAppSelector(selectUpcomingSessions);
  const loading = useAppSelector(selectUpcomingSessionsLoading);
  const allRawRequests = useAppSelector(selectRequests);
  const unreadCount = useAppSelector(selectUnreadCount);
  const requestsCurrentPage = useAppSelector(selectRequestsCurrentPage);
  const requestsLastPage = useAppSelector(selectRequestsLastPage);
  const loadingAllRequests = useAppSelector(selectRequestsLoadingMore);
  const hasMoreRequests = requestsCurrentPage < requestsLastPage;

  const isRTL = i18n.language?.startsWith("ar");
  const { isSmallScreen, padding, fontSize, iconSize, bannerHeight, cardBorderRadius } = responsive;
  const dirRow = {
    flexDirection: isRTL ? ("row-reverse" as const) : ("row" as const),
  };
  const alignText = {
    textAlign: isRTL ? ("right" as const) : ("left" as const),
  };
  const writing = {
    writingDirection: isRTL ? ("rtl" as const) : ("ltr" as const),
  };

  const allSessions = useMemo<Session[]>(() => {
    return rawRequests
      .map((r) => formatSessionFromRequest(r))
      .filter((s): s is Session => s !== null)
      .sort((a, b) => {
        const aTime = a.requestedDate
          ? new Date(`${a.requestedDate}T${a.timeIso || '00:00:00'}`).getTime()
          : Infinity;
        const bTime = b.requestedDate
          ? new Date(`${b.requestedDate}T${b.timeIso || '00:00:00'}`).getTime()
          : Infinity;
        return aTime - bTime;
      });
  }, [rawRequests]);

  const sessions = useMemo<Session[]>(() => {
    return showAll ? allSessions : allSessions.slice(0, 5);
  }, [allSessions, showAll]);

  const allRequestsSessions = useMemo<Session[]>(() => {
    return allRawRequests
      .map((r) => formatSessionFromRequest(r))
      .filter((s): s is Session => s !== null)
      .sort((a, b) => {
        const aTime = a.requestedDate
          ? new Date(`${a.requestedDate}T${a.timeIso || '00:00:00'}`).getTime()
          : Infinity;
        const bTime = b.requestedDate
          ? new Date(`${b.requestedDate}T${b.timeIso || '00:00:00'}`).getTime()
          : Infinity;
        return aTime - bTime;
      });
  }, [allRawRequests]);

  const visibleRequestsSessions = useMemo<Session[]>(() => {
    return showAllRequests ? allRequestsSessions : allRequestsSessions.slice(0, 3);
  }, [allRequestsSessions, showAllRequests]);

  const handleShowMoreRequests = useCallback(async () => {
    if (allRawRequests.length === 0) {
      await dispatch(fetchSessionRequests()).unwrap().catch(() => {});
    } else if (hasMoreRequests) {
      dispatch(fetchMoreSessionRequests(requestsCurrentPage + 1));
    }
    setShowAllRequests(true);
  }, [allRawRequests.length, hasMoreRequests, requestsCurrentPage, dispatch]);

  const loadSessions = useCallback(async () => {
    try {
      setIsPending(false);
      await dispatch(fetchUpcomingSessions()).unwrap();
    } catch (error: any) {
      const errStr = typeof error === 'string' ? error : (error?.message ?? '');
      if (error?.status === 401 || errStr.includes("401") || errStr.toLowerCase().includes("pending")) {
        setIsPending(true);
      } else {
        console.error("Failed to load sessions:", error);
      }
    }
  }, [dispatch]);

  useEffect(() => {
    loadSessions();
    dispatch(fetchNotifications());
  }, [loadSessions, dispatch]);

  const todayLabel = useMemo(() => {
    const d = new Date();
    const locale = isRTL ? "ar-EG-u-nu-latn" : "en-US";
    const weekday = d.toLocaleDateString(locale, { weekday: "long" });
    const monthDay = d.toLocaleDateString(locale, {
      month: "long",
      day: "numeric",
    });
    return isRTL
      ? `اليوم • ${weekday}، ${monthDay}`
      : `Today • ${weekday}, ${monthDay}`;
  }, [isRTL]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadSessions();
    setRefreshing(false);
  }, [loadSessions]);

  const onContactTrainer = useCallback(async (phone: string) => {
    const url = Platform.select({
      ios: `telprompt:${phone}`,
      android: `tel:${phone}`,
      default: `tel:${phone}`,
    });
    if (!url) return;
    const can = await Linking.canOpenURL(url);
    if (can) Linking.openURL(url);
  }, []);

  const onAddToCalendar = useCallback(async (s: Session) => {
    if (!s.requestedDate) return;
    const startDate = new Date(`${s.requestedDate}T${s.timeIso || "00:00:00"}`);
    const endDate = new Date(startDate.getTime() + (s.durationMins || 60) * 60 * 1000);

    // Format: YYYYMMDDTHHmmssZ
    const fmt = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const title = encodeURIComponent(
      isRTL ? `${s.type_ar} - ${s.childName_ar}` : `${s.type_en} - ${s.childName_en}`
    );
    const details = encodeURIComponent(
      isRTL ? `المدرب: ${s.trainerName_ar}` : `Trainer: ${s.trainerName_en}`
    );
    const location = encodeURIComponent(isRTL ? s.location_ar : s.location_en);

    if (Platform.OS === "ios") {
      // iOS: use seconds since 2001-01-01 (Core Data epoch)
      const CORE_DATA_EPOCH_OFFSET = 978307200; // seconds between 1970 and 2001
      const startSec = Math.floor(startDate.getTime() / 1000) - CORE_DATA_EPOCH_OFFSET;
      const iosUrl = `calshow://${startSec}`;
      const can = await Linking.canOpenURL(iosUrl);
      if (can) {
        Linking.openURL(iosUrl);
        return;
      }
    }

    // Android + fallback: Google Calendar
    const googleUrl = `https://calendar.google.com/calendar/r/eventedit?text=${title}&dates=${fmt(startDate)}/${fmt(endDate)}&details=${details}&location=${location}`;
    Linking.openURL(googleUrl);
  }, [isRTL]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ paddingBottom: 26 }}
      >
        {/* ================= HEADER (Mirrors exactly) ================= */}
        <AppHeader
          isRTL={isRTL}
          isSmallScreen={isSmallScreen}
          paddingHorizontal={padding.horizontal}
          fontSize={fontSize}
          iconSize={iconSize}
          onMenuPress={() => navigation.openDrawer()}
          onBellPress={() => router.push("/(parent)/notifications")}
          unreadCount={unreadCount}
          centerContent={
            <View style={[{ alignItems: isRTL ? "flex-end" : "flex-start" }]}>
              <View
                style={[
                  { alignItems: "center" },
                  { flexDirection: isRTL ? "row" : "row" },
                ]}
              >
                {!isRTL && <Text style={{ fontSize: isSmallScreen ? 14 : 18 }}>👋</Text>}
                <Text
                  style={[
                    {
                      fontSize: isSmallScreen ? 12 : 14,
                      fontWeight: "600",
                      color: "#111827",
                      marginHorizontal: isSmallScreen ? 4 : 6,
                    },
                    alignText,
                    writing,
                  ]}
                >
                  {isRTL ? "مرحبًا أيها الوالد!" : "Welcome, Parent!"}
                </Text>
                {isRTL && (
                  <Text style={{ fontSize: isSmallScreen ? 14 : 18, marginLeft: isSmallScreen ? 4 : 6 }}>👋</Text>
                )}
              </View>

              <Text
                style={[
                  { fontSize: fontSize.xs, color: "#9CA3AF", marginTop: 2 },
                  alignText,
                  writing,
                ]}
              >
                {todayLabel}
              </Text>
            </View>
          }
        />

        {/* ================= BANNER (same in both screenshots) ================= */}
        <View style={{ paddingHorizontal: 8, marginTop: 4 }}>
          <View
            style={{
              borderRadius: cardBorderRadius,
              overflow: "hidden",
            }}
          >
            <ImageBackground
              source={require("../../assets/images/p1.png")}
              resizeMode="cover"
              style={{ height: bannerHeight, width: "100%" }}
            />
          </View>
        </View>

        {/* ================= SECTION HEADER (Mirrors exactly) ================= */}
        <View style={{ paddingHorizontal: padding.horizontal, marginTop: isSmallScreen ? 16 : 24, marginBottom: 12 }}>
          <View
            style={[
              { alignItems: "flex-end", justifyContent: "space-between" },
              dirRow,
            ]}
          >
            {/* Title first (so row-reverse puts it on right in AR, left in EN) */}
            <Text
              style={[
                { fontSize: fontSize['lg'], fontWeight: "400", color: "#000" },
                alignText,
                writing,
              ]}
            >
              {isRTL ? "الجلسات القادمة" : "Upcoming Sessions"}
            </Text>

            <TouchableOpacity
              onPress={() => router.push("/(parent)/progress")}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                {/* LTR: text then arrow-right. RTL: arrow-left then text (like screenshot). */}
                {isRTL && <Ionicons name="arrow-back" size={iconSize.sm} color={BLUE} />}
                <Text
                  style={[
                    {
                      color: BLUE,
                      fontSize: fontSize.base,
                      fontWeight: "500",
                      // underlineColorAndroid: BLUE,
                      textDecorationLine: "underline",
                      marginHorizontal: isSmallScreen ? 4 : 6,
                    },
                    writing,
                  ]}
                >
                  {isRTL ? "عرض الجدول الزمني الكامل" : "View Full Schedule"}
                </Text>
                {!isRTL && (
                  <Ionicons name="arrow-forward" size={iconSize.sm} color={BLUE} />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* ================= SESSIONS LIST ================= */}
        <View style={{ paddingHorizontal: padding.horizontal }}>
          {loading ? (
            <View style={{ paddingVertical: isSmallScreen ? 32 : 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={BLUE} />
              <Text style={{ color: '#6B7280', marginTop: 12, fontSize: fontSize.base }}>
                {isRTL ? "جارٍ التحميل..." : "Loading..."}
              </Text>
            </View>
          ) : isPending ? (
            <View style={{ paddingVertical: isSmallScreen ? 32 : 40, alignItems: 'center' }}>
              <Ionicons name="time-outline" size={iconSize.xl} color="#F59E0B" />
              <Text style={{ color: '#6B7280', marginTop: 12, textAlign: 'center', fontSize: fontSize.base, ...writing }}>
                {isRTL
                  ? "حسابك في انتظار موافقة المسؤول"
                  : "Your account is pending admin approval"}
              </Text>
            </View>
          ) : sessions.length === 0 ? (
            <View style={{ paddingVertical: isSmallScreen ? 32 : 40, alignItems: 'center' }}>
              <Ionicons name="calendar-outline" size={iconSize.xl} color="#D1D5DB" />
              <Text style={{ color: '#6B7280', marginTop: 12, textAlign: 'center', fontSize: fontSize.base, ...writing }}>
                {isRTL ? "لا توجد جلسات قادمة" : "No upcoming sessions"}
              </Text>
            </View>
          ) : (
            sessions.map((s) => {
              const type = isRTL ? s.type_ar : s.type_en;
              const child = isRTL ? s.childName_ar : s.childName_en;
              const loc = isRTL ? s.location_ar : s.location_en;
              const trainer = isRTL ? s.trainerName_ar : s.trainerName_en;
              const dateLabel = isRTL ? s.dateLabel_ar : s.dateLabel_en;

              return (
                <View key={s.id} style={{ marginBottom: isSmallScreen ? 10 : 14 }}>
                  <ShadowCard borderRadius={cardBorderRadius}>
                    <View style={{ padding: padding.card }}>
                      {/* Top row mirrors (date on right in EN, on left in AR) */}
                      <View style={[{ alignItems: "flex-start" }, dirRow]}>
                        {/* vertical line (left in EN, right in AR) - ONLY top content height */}
                        <View
                          style={{
                            width: 3,
                            borderRadius: 99,
                            backgroundColor: LIGHT_GRAY,
                            marginRight: isRTL ? 0 : (isSmallScreen ? 8 : 12),
                            marginLeft: isRTL ? (isSmallScreen ? 8 : 12) : 0,
                            height: isSmallScreen ? 52 : 62,
                            marginTop: 4,
                          }}
                        />

                        {/* Details */}
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              {
                                fontSize: fontSize.xl,
                                fontWeight: "400",
                                color: "#111827",
                              },
                              alignText,
                              writing,
                            ]}
                          >
                            {type}
                          </Text>

                          {/* LTR matches screenshot: "For: Sarah    Main Gym" same line */}
                          {!isRTL ? (
                            <>
                              <View
                                style={{
                                  flexDirection: "row",
                                  marginTop: isSmallScreen ? 4 : 6,
                                  // justifyContent: "space-between",
                                  alignItems: "center",
                                  
                                }}
                              >
                                <Text className="mr-3"
                                  style={{ fontSize: fontSize.sm, color: "#374151" }}
                                >
                                  <Text style={{ fontWeight: "700" }}>
                                    For:{" "}
                                  </Text>
                                  {child}
                                </Text>
                                <Text
                                  style={{ fontSize: fontSize.sm, color: "#374151" }}
                                >
                                  {loc}
                                </Text>
                              </View>

                              <Text
                                style={{
                                  fontSize: fontSize.sm,
                                  color: "#374151",
                                  marginTop: isSmallScreen ? 4 : 6,
                                }}
                              >
                                <Text style={{ fontWeight: "700" }}>
                                  Trainer:{" "}
                                </Text>
                                {trainer}
                              </Text>
                            </>
                          ) : (
                            /* RTL matches screenshot: For line, then location line, then trainer line */
                            <>
                              <Text
                                style={[
                                  {
                                    fontSize: fontSize.sm,
                                    color: "#374151",
                                    marginTop: isSmallScreen ? 4 : 6,
                                  },
                                  alignText,
                                  writing,
                                ]}
                              >
                                <Text style={{ fontWeight: "700" }}>ل: </Text>
                                {child}
                              </Text>

                              <Text
                                style={[
                                  {
                                    fontSize: fontSize.sm,
                                    color: "#374151",
                                    marginTop: isSmallScreen ? 4 : 6,
                                  },
                                  alignText,
                                  writing,
                                ]}
                              >
                                {loc}
                              </Text>

                              <Text
                                style={[
                                  {
                                    fontSize: fontSize.sm,
                                    color: "#374151",
                                    marginTop: isSmallScreen ? 4 : 6,
                                  },
                                  alignText,
                                  writing,
                                ]}
                              >
                                <Text style={{ fontWeight: "700" }}>
                                  المدرب:{" "}
                                </Text>
                                {trainer}
                              </Text>
                            </>
                          )}
                        </View>

                        {/* Date label */}
                        <View
                          style={{
                            alignItems: isRTL ? "flex-start" : "flex-end",
                            minWidth: isSmallScreen ? 100 : 130,
                            paddingTop: isRTL ? (isSmallScreen ? 4 : 6) : 4,

                            // paddingRight: isRTL ? 0 : (isSmallScreen ? 8 : 12),
                          }}
                        >
                          <Text
                            style={[
                              { color: BLUE, fontSize: fontSize.sm, fontWeight: "800" },
                              { textAlign: isRTL ? "left" : "right" },
                              writing,
                            ]}
                          >
                            {dateLabel}
                          </Text>
                        </View>
                      </View>

                      {/* Buttons row mirrors (blue right in AR, left in EN) */}
                      <View style={[{ marginTop: isSmallScreen ? 8 : 12 }, dirRow]}>
                        {/* Blue button */}
                        <TouchableOpacity
                          onPress={() => onAddToCalendar(s)}
                          style={{
                            flex: 1,
                            backgroundColor: BLUE,
                            borderRadius: isSmallScreen ? 10 : 12,
                            paddingVertical: isSmallScreen ? 10 : 12,
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: isRTL ? "row-reverse" : "row",
                            marginRight: isRTL ? 0 : (isSmallScreen ? 6 : 10),
                            marginLeft: isRTL ? (isSmallScreen ? 6 : 10) : 0,
                          }}
                        >
                          <Ionicons className="ml-2"
                            name="calendar-outline"
                            size={isSmallScreen ? 14 : 18}
                            color="#fff"
                          />
                          <Text
                            style={[
                              {
                                color: "#fff",
                                fontWeight: "800",
                                fontSize: isSmallScreen ? 10 : 12,
                                marginHorizontal: isSmallScreen ? 4 : 10,
                              },
                              writing,
                            ]}
                          >
                            {isRTL ? "أضف إلى التقويم" : "ADD TO CALENDAR"}
                          </Text>
                        </TouchableOpacity>

                        {/* Outline button */}
                        <TouchableOpacity
                          onPress={() => onContactTrainer(s.phone)}
                          style={{
                            flex: 1,
                            backgroundColor: "#fff",
                            borderRadius: isSmallScreen ? 10 : 12,
                            paddingVertical: isSmallScreen ? 10 : 12,
                            alignItems: "center",
                            justifyContent: "center",
                            borderWidth: 1.8,
                            borderColor: GRAY_BORDER,
                            flexDirection: isRTL ? "row-reverse" : "row",
                          }}
                        >
                          <Ionicons className="ml-2"
                          // style={{ marginHorizontal: isSmallScreen ? 4 : 10 } ,marginLeft: isRTL ? 0 : (isSmallScreen ? 4 : 10), marginRight: isRTL ? (isSmallScreen ? 4 : 10) : 0 }}
                            name="call-outline"
                            size={isSmallScreen ? 14 : 18}
                            color="#111827"
                          />
                          <Text
                            style={[
                              {
                                color: "#111827",
                                fontWeight: "800",
                                fontSize: isSmallScreen ? 10 : 12,
                                marginHorizontal: isSmallScreen ? 4 : 10,
                              },
                              writing,
                            ]}
                          >
                            {isRTL ? "الاتصال بالمدرب" : "CONTACT TRAINER"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </ShadowCard>
                </View>
              );
            })
          )}

          {/* Show More / Show Less button */}
          {/* {allSessions.length > 5 && (
            <TouchableOpacity
              onPress={() => setShowAll((v) => !v)}
              style={{
                marginTop: 8,
                paddingVertical: 12,
                alignItems: 'center',
                borderWidth: 1.5,
                borderColor: BLUE,
                borderRadius: cardBorderRadius,
                backgroundColor: '#fff',
              }}
            >
              <Text style={{ color: BLUE, fontWeight: '700', fontSize: fontSize.sm }}>
                {showAll
                  ? (isRTL ? 'عرض أقل' : 'Show Less')
                  : (isRTL ? `عرض المزيد (${allSessions.length - 5})` : `Show More (${allSessions.length - 5})`)}
              </Text>
            </TouchableOpacity>
          )} */}
        </View>

        {/* ================= ALL SESSION REQUESTS SECTION ================= */}
        <View style={{ paddingHorizontal: padding.horizontal, marginTop: isSmallScreen ? 20 : 28 }}>
          {/* Section Header */}
          {/* <View style={[{ alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 12 }, dirRow]}>
            <Text style={[{ fontSize: fontSize['lg'], fontWeight: '400', color: '#000' }, alignText, writing]}>
              {isRTL ? 'جميع الطلبات' : 'All Requests'}
            </Text>
          </View> */}

          {/* Sessions list */}
          {/* {visibleRequestsSessions.map((s) => {
            const type = isRTL ? s.type_ar : s.type_en;
            const child = isRTL ? s.childName_ar : s.childName_en;
            const loc = isRTL ? s.location_ar : s.location_en;
            const trainer = isRTL ? s.trainerName_ar : s.trainerName_en;
            const dateLabel = isRTL ? s.dateLabel_ar : s.dateLabel_en;

            return (
              <View key={s.id} style={{ marginBottom: isSmallScreen ? 10 : 14 }}>
                <ShadowCard borderRadius={cardBorderRadius}>
                  <View style={{ padding: padding.card }}>
                    <View style={[{ alignItems: 'flex-start' }, dirRow]}>
                      <View style={{
                        width: 3,
                        borderRadius: 99,
                        backgroundColor: LIGHT_GRAY,
                        marginRight: isRTL ? 0 : (isSmallScreen ? 8 : 12),
                        marginLeft: isRTL ? (isSmallScreen ? 8 : 12) : 0,
                        height: isSmallScreen ? 52 : 62,
                        marginTop: 4,
                      }} />
                      <View style={{ flex: 1 }}>
                        <Text style={[{ fontSize: fontSize.xl, fontWeight: '400', color: '#111827' }, alignText, writing]}>
                          {type}
                        </Text>
                        <Text style={[{ fontSize: fontSize.sm, color: '#374151', marginTop: isSmallScreen ? 4 : 6 }, alignText, writing]}>
                          <Text style={{ fontWeight: '700' }}>{isRTL ? 'ل: ' : 'For: '}</Text>{child}
                        </Text>
                        <Text style={[{ fontSize: fontSize.sm, color: '#374151', marginTop: isSmallScreen ? 4 : 6 }, alignText, writing]}>
                          <Text style={{ fontWeight: '700' }}>{isRTL ? 'المدرب: ' : 'Trainer: '}</Text>{trainer}
                        </Text>
                      </View>
                      <View style={{ alignItems: isRTL ? 'flex-start' : 'flex-end', minWidth: isSmallScreen ? 100 : 130, paddingTop: 4 }}>
                        <Text style={[{ color: BLUE, fontSize: fontSize.sm, fontWeight: '800' }, { textAlign: isRTL ? 'left' : 'right' }, writing]}>
                          {dateLabel}
                        </Text>
                        <Text style={{ color: '#6B7280', fontSize: fontSize.xs, marginTop: 4 }}>{loc}</Text>
                      </View>
                    </View>
                  </View>
                </ShadowCard>
              </View>
            );
          })} */}

          {/* Load More / Show Less button */}
          {/* {showAllRequests ? (
            <>
              {hasMoreRequests && (
                <TouchableOpacity
                  onPress={() => dispatch(fetchMoreSessionRequests(requestsCurrentPage + 1))}
                  disabled={loadingAllRequests}
                  style={{ marginTop: 8, paddingVertical: 12, alignItems: 'center', borderWidth: 1.5, borderColor: BLUE, borderRadius: cardBorderRadius, backgroundColor: '#fff' }}
                >
                  {loadingAllRequests
                    ? <ActivityIndicator size="small" color={BLUE} />
                    : <Text style={{ color: BLUE, fontWeight: '700', fontSize: fontSize.sm }}>{isRTL ? 'تحميل المزيد' : 'Load More'}</Text>
                  }
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => setShowAllRequests(false)}
                style={{ marginTop: 8, paddingVertical: 12, alignItems: 'center', borderWidth: 1.5, borderColor: BLUE, borderRadius: cardBorderRadius, backgroundColor: '#fff' }}
              >
                <Text style={{ color: BLUE, fontWeight: '700', fontSize: fontSize.sm }}>{isRTL ? 'عرض أقل' : 'Show Less'}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={handleShowMoreRequests}
              disabled={loadingAllRequests}
              style={{ marginTop: 8, paddingVertical: 12, alignItems: 'center', borderWidth: 1.5, borderColor: BLUE, borderRadius: cardBorderRadius, backgroundColor: '#fff' }}
            >
              {loadingAllRequests
                ? <ActivityIndicator size="small" color={BLUE} />
                : <Text style={{ color: BLUE, fontWeight: '700', fontSize: fontSize.sm }}>{isRTL ? 'عرض المزيد' : 'Show More'}</Text>
              }
            </TouchableOpacity>
          )} */}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
