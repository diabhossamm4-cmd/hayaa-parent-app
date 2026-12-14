import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import {
  fetchSessionRequests,
  fetchMoreSessionRequests,
  selectRequests,
  selectRequestsLoading,
  selectRequestsLoadingMore,
  selectRequestsCurrentPage,
  selectRequestsLastPage,
} from "../../src/store/slices/requestsSlice";
import { useResponsive } from "../../src/hooks/useResponsive";

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  pending:   { bg: "#FEF3C7", text: "#D97706", label: "Pending" },
  approved:  { bg: "#D1FAE5", text: "#059669", label: "Approved" },
  rejected:  { bg: "#FEE2E2", text: "#DC2626", label: "Rejected" },
  cancelled: { bg: "#F3F4F6", text: "#6B7280", label: "Cancelled" },
};

export default function MyRequestsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { padding, fontSize, iconSize, cardBorderRadius, isSmallScreen } = useResponsive();

  const isRTL = i18n.language?.startsWith("ar");
  const dirRow = { flexDirection: isRTL ? "row-reverse" as const : "row" as const };
  const alignText = { textAlign: isRTL ? "right" as const : "left" as const };

  const requests = useAppSelector(selectRequests);
  const isLoading = useAppSelector(selectRequestsLoading);
  const isLoadingMore = useAppSelector(selectRequestsLoadingMore);
  const currentPage = useAppSelector(selectRequestsCurrentPage);
  const lastPage = useAppSelector(selectRequestsLastPage);

  const hasMore = currentPage < lastPage;

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      dispatch(fetchMoreSessionRequests(currentPage + 1));
    }
  };

  useEffect(() => {
    dispatch(fetchSessionRequests());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchSessionRequests());
  };

  const statusInfo = (status: string) =>
    STATUS_COLORS[status] ?? STATUS_COLORS.pending;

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
          {t("parent.sessionRequests.title") || "Session Requests"}
        </Text>
        <View style={{ width: isSmallScreen ? 36 : 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: padding.horizontal,
          paddingVertical: isSmallScreen ? 16 : 20,
          paddingBottom: 100,
        }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
      >
        {isLoading && requests.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : requests.length === 0 ? (
          /* Empty State */
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Ionicons name="document-text-outline" size={64} color="#D1D5DB" />
            <Text style={{ fontSize: fontSize.base, color: "#9CA3AF", marginTop: 16 }}>
              {t("parent.requests.noRequests") || "No session requests yet"}
            </Text>
          </View>
        ) : (
          requests.map((req) => {
            const { bg, text, label } = statusInfo(req.status);
            return (
              <TouchableOpacity
                key={req.id}
                activeOpacity={0.7}
                onPress={() => router.push({ pathname: "/(parent)/session-request/[id]", params: { id: req.id } } as any)}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: cardBorderRadius,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  padding: isSmallScreen ? 14 : 16,
                  marginBottom: isSmallScreen ? 10 : 12,
                }}
              >
                {/* Row: child name + status badge */}
                <View style={[{ alignItems: "center", justifyContent: "space-between", marginBottom: 8 }, dirRow]}>
                  <Text style={[{ fontSize: fontSize.base, fontWeight: "700", color: "#111827" }, alignText]}>
                    {req.childName || "—"}
                  </Text>
                  <View style={{ backgroundColor: bg, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 }}>
                    <Text style={{ fontSize: fontSize.xs, fontWeight: "600", color: text }}>
                      {t(`${req.status}`) || label}
                    </Text>
                  </View>
                </View>

                {/* Program */}
                {req.programName ? (
                  <View style={[{ alignItems: "center", gap: 6, marginBottom: 6 }, dirRow]}>
                    <Ionicons name="barbell-outline" size={14} color="#6B7280" />
                    <Text style={[{ fontSize: fontSize.sm, color: "#374151" }, alignText]}>
                      {req.programName}
                    </Text>
                  </View>
                ) : null}

                {/* Date range */}
                {req.requestedDate ? (
                  <View style={[{ alignItems: "center", gap: 6, marginBottom: 4 }, dirRow]}>
                    <Ionicons name="calendar-outline" size={14} color="#6B7280" />
                    <Text style={{ fontSize: fontSize.sm, color: "#6B7280" }}>
                      {req.requestedDate}
                      {req.requestedEndDate && req.requestedEndDate !== req.requestedDate
                        ? ` → ${req.requestedEndDate}`
                        : ""}
                    </Text>
                  </View>
                ) : null}

                {/* Time range */}
                {req.requestedTime ? (
                  <View style={[{ alignItems: "center", gap: 6, marginBottom: 4 }, dirRow]}>
                    <Ionicons name="time-outline" size={14} color="#6B7280" />
                    <Text style={{ fontSize: fontSize.sm, color: "#6B7280" }}>
                      {req.requestedTime}
                      {req.requestedTimeTo ? ` – ${req.requestedTimeTo}` : ""}
                    </Text>
                  </View>
                ) : null}

                {/* Trainer */}
                {req.trainerName ? (
                  <View style={[{ alignItems: "center", gap: 6, marginBottom: 4 }, dirRow]}>
                    <Ionicons name="person-outline" size={14} color="#6B7280" />
                    <Text style={{ fontSize: fontSize.sm, color: "#6B7280" }}>
                      {req.trainerName}
                    </Text>
                  </View>
                ) : null}

                {/* Requirements/Notes */}
                {req.notes ? (
                  <View style={[{ alignItems: "flex-start", gap: 6, marginTop: 4 }, dirRow]}>
                    <Ionicons name="document-text-outline" size={14} color="#9CA3AF" style={{ marginTop: 2 }} />
                    <Text style={[{ fontSize: fontSize.sm, color: "#9CA3AF", flex: 1 }, alignText]} numberOfLines={2}>
                      {req.notes}
                    </Text>
                  </View>
                ) : null}

                {/* Admin Notes */}
                {req.adminNotes ? (
                  <View style={{
                    backgroundColor: "#F0FDF4",
                    borderRadius: 8,
                    padding: 8,
                    marginTop: 6,
                  }}>
                    <Text style={[{ fontSize: fontSize.xs, color: "#059669", fontWeight: "600", marginBottom: 2 }, alignText]}>
                      {isRTL ? "ملاحظة الأدمن" : "Admin Note"}
                    </Text>
                    <Text style={[{ fontSize: fontSize.sm, color: "#374151" }, alignText]}>
                      {req.adminNotes}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })
        )}

        {/* Load More */}
        {hasMore && (
          <TouchableOpacity
            onPress={handleLoadMore}
            disabled={isLoadingMore}
            style={{
              marginTop: 8,
              paddingVertical: 14,
              alignItems: 'center',
              borderWidth: 1.5,
              borderColor: '#2563EB',
              borderRadius: cardBorderRadius,
              backgroundColor: '#fff',
            }}
          >
            {isLoadingMore ? (
              <ActivityIndicator size="small" color="#2563EB" />
            ) : (
              <Text style={{ color: '#2563EB', fontWeight: '700', fontSize: fontSize.sm }}>
                {isRTL ? 'تحميل المزيد' : 'Load More'}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Create Request Button */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          paddingHorizontal: padding.horizontal,
          paddingVertical: isSmallScreen ? 16 : 20,
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#F3F4F6",
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: "#2563EB",
            borderRadius: cardBorderRadius,
            paddingVertical: isSmallScreen ? 14 : 16,
            alignItems: "center",
          }}
          onPress={() => router.push("/(parent)/session-requests")}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: fontSize.base }}>
            {t("parent.sessionRequests.createRequest") || "Create Request"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
