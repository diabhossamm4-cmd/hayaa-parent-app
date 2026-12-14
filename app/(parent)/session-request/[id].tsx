import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// import parentApi from "../../../src/api/parent";
import { useResponsive } from "../../../src/hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "../../../src/store/hooks";
import {
    cancelSessionRequest,
    fetchSessionRequestById,
    selectRequests,
    selectRequestsError,
    selectRequestsLoading,
  } from "../../../src/store/slices/requestsSlice";

export default function SessionRequestDetailsScreen() {
  const { t, i18n } = useTranslation();
  const params = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const id = params.id;
  const { isSmallScreen, padding, fontSize, iconSize, cardBorderRadius } =
    useResponsive();

  const isRTL = i18n.language?.startsWith("ar");
  const dirRow = {
    flexDirection: isRTL ? ("row-reverse" as const) : ("row" as const),
  };
  const alignText = {
    textAlign: isRTL ? ("right" as const) : ("left" as const),
  };

  const requests = useAppSelector(selectRequests);
  const requestsLoading = useAppSelector(selectRequestsLoading);
  const requestsError = useAppSelector(selectRequestsError);
  const storedRequest = requests.find((r) => r.id === id);
  const loading = requestsLoading && !storedRequest;

  const [cancelling, setCancelling] = useState(false);
  const [data, setData] = useState<any>(storedRequest ?? null);

  // fetch if not preloaded (deep link)
  useEffect(() => {
    if (!storedRequest && id) {
      dispatch(fetchSessionRequestById(id))
        .unwrap()
        .catch((err: any) => {
          Alert.alert(t("common.error"), err?.message || "Failed to load request");
        });
    }
  }, [dispatch, id, storedRequest, t]);

  // update data if store changes (e.g. after cancel)
  useEffect(() => {
    if (storedRequest) setData(storedRequest);
  }, [storedRequest]);

  useEffect(() => {
    if (requestsError && !storedRequest) {
      Alert.alert(t("common.error"), requestsError);
    }
  }, [requestsError, storedRequest, t]);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return { bg: "#fef3c7", text: "#b45309", border: "#fde68a" };
      case "approved":
        return { bg: "#d1fae5", text: "#059669", border: "#a7f3d0" };
      case "rejected":
        return { bg: "#fee2e2", text: "#dc2626", border: "#fecaca" };
      case "cancelled":
        return { bg: "#f3f4f6", text: "#374151", border: "#e5e7eb" };
      default:
        return { bg: "#f3f4f6", text: "#374151", border: "#e5e7eb" };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "time-outline";
      case "approved":
        return "checkmark-circle-outline";
      case "rejected":
        return "close-circle-outline";
      case "cancelled":
        return "ban-outline";
      default:
        return "help-circle-outline";
    }
  };

  const formatDuration = () => {
    const from = data?.requestedTime;
    const to = data?.requestedTimeTo;
    const dur = data?.duration;
    if (from || to) {
      return `${from || "-"}${from || to ? " - " : ""}${to || ""}${dur ? ` (${dur} min)` : ""}`;
    }
    return dur ? `${dur} min` : "-";
  };

  const handleCancel = () => {
    Alert.alert(t("common.confirm"), t("parent.requests.cancelMessage"), [
      { text: t("common.no"), style: "cancel" },
      {
        text: t("common.yes"),
        style: "destructive",
        onPress: async () => {
          setCancelling(true);
          try {
            await dispatch(cancelSessionRequest(id)).unwrap();
            router.replace("/(parent)/my-requests" as any);
          } catch (e: any) {
            Alert.alert(t("common.error"), e?.message || "Failed to cancel");
          } finally {
            setCancelling(false);
          }
        },
      },
    ]);
  };

  const Header = () => (
    <View
      style={[
        {
          alignItems: "center",
          paddingHorizontal: padding.horizontal,
          paddingVertical: isSmallScreen ? 12 : 16,
          backgroundColor: "#fff",
          borderBottomWidth: 1,
          borderBottomColor: "#f3f4f6",
        },
        dirRow,
      ]}
    >
      <TouchableOpacity
        onPress={() => router.replace("/(parent)/my-requests" as any)}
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
        {t("parent.requests.requestDetails")}
      </Text>
      <View style={{ width: isSmallScreen ? 36 : 40 }} />
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#f9fafb" }}>
        <Header />
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator size="large" color="#2563EB" />
          <Text
            style={{ color: "#6b7280", marginTop: 16, fontSize: fontSize.base }}
          >
            {t("common.loading")}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#f9fafb" }}>
        <Header />
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: isSmallScreen ? 20 : 24,
          }}
        >
          <Ionicons
            name="document-outline"
            size={isSmallScreen ? 56 : 64}
            color="#D1D5DB"
          />
          <Text
            style={{
              color: "#6b7280",
              textAlign: "center",
              marginTop: 16,
              fontSize: fontSize.base,
            }}
          >
            {t("parent.requests.noData")}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusColors = getStatusColor(data.status);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f9fafb" }}>
      <Header />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: padding.horizontal,
          paddingVertical: padding.vertical,
          paddingBottom: 40,
        }}
      >
        {/* Status + Request ID */}
        <View
          style={{
            backgroundColor: "#fff",
            borderRadius: cardBorderRadius,
            padding: isSmallScreen ? 16 : 20,
            marginBottom: isSmallScreen ? 12 : 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
          }}
        >
          <View
            style={[
              { alignItems: "center", justifyContent: "center", marginBottom: isSmallScreen ? 2 : 2  },
              dirRow,
            ]}
          >
            {/* <View
              style={{
                backgroundColor: "#f9fafb",
                borderRadius: isSmallScreen ? 8 : 10,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Text
                style={[{ fontSize: fontSize.xs, color: "#6b7280" }, alignText]}
              >
                {/* #{id} */}
              {/* </Text> */}
            {/* </View> */} 
            <View
              style={{
                paddingHorizontal: isSmallScreen ? 12 : 16,
                paddingVertical: 8,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: statusColors.bg,
                borderColor: statusColors.border,
              }}
            >
              <View style={[{ alignItems: "center", gap: 6 }, dirRow]}>
                <Ionicons
                  name={getStatusIcon(data.status) as any}
                  size={iconSize.sm}
                  color={statusColors.text}
                />
                <Text
                  style={{
                    fontSize: fontSize.sm,
                    fontWeight: "bold",
                    color: statusColors.text,
                  }}
                >
                  {data.status?.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Child Info */}
        <View
          style={{
            backgroundColor: "#fff",
            borderRadius: cardBorderRadius,
            padding: isSmallScreen ? 16 : 20,
            marginBottom: isSmallScreen ? 12 : 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
          }}
        >
          <View style={[{ alignItems: "center", marginBottom: isSmallScreen ? 10 : 12 }, dirRow]}>
            <Ionicons name="person-outline" size={iconSize.sm} color="#2563EB" />
            <Text style={[{ fontSize: fontSize.lg, fontWeight: "bold", color: "#111827" }, isRTL ? { marginRight: 8 } : { marginLeft: 8 }]}>
              {t("parent.requests.childInfo")}
            </Text>
          </View>

          {/* Program row */}
          <View style={[{ justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
            <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.program")}</Text>
            <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.programName || "-"}</Text>
          </View>

          {/* Clients list */}
          {data.clients && data.clients.length > 0 ? (
            data.clients.map((c: any, i: number) => (
              <View
                key={c.id || i}
                style={{
                  marginTop: 10,
                  paddingTop: 10,
                  borderTopWidth: i > 0 ? 1 : 0,
                  borderTopColor: "#f3f4f6",
                }}
              >
                <View style={[{ justifyContent: "space-between", paddingVertical: 4 }, dirRow]}>
                  <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.childName")}</Text>
                  <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>
                    {`${c.firstName} ${c.lastName}`.trim() || "-"}
                  </Text>
                </View>
                <View style={[{ justifyContent: "space-between", paddingVertical: 4 }, dirRow]}>
                  <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.birthDate")}</Text>
                  <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{c.birthDate || "-"}</Text>
                </View>
                <View style={[{ justifyContent: "space-between", paddingVertical: 4 }, dirRow]}>
                  <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.age")}</Text>
                  <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{c.age ?? "-"}</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={{ marginTop: 10 }}>
              <View style={[{ justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
                <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.childName")}</Text>
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.childName || "-"}</Text>
              </View>
              <View style={[{ justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
                <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.birthDate")}</Text>
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.childBirthDate || "-"}</Text>
              </View>
              <View style={[{ justifyContent: "space-between", paddingVertical: 8 }, dirRow]}>
                <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.age")}</Text>
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.childAge ?? "-"}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Parent Info */}
        {(data.parentName || data.parentPhone || data.parentId) && (
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: cardBorderRadius,
              padding: isSmallScreen ? 16 : 20,
              marginBottom: isSmallScreen ? 12 : 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 2,
              elevation: 1,
            }}
          >
            <View
              style={[
                { alignItems: "center", marginBottom: isSmallScreen ? 10 : 12 },
                dirRow,
              ]}
            >
              <Ionicons name="people-outline" size={iconSize.sm} color="#2563EB" />
              <Text
                style={[
                  { fontSize: fontSize.lg, fontWeight: "bold", color: "#111827" },
                  isRTL ? { marginRight: 8 } : { marginLeft: 8 },
                ]}
              >
                {t("parent.requests.parentInfo")}
              </Text>
            </View>
            <View style={{ gap: 8 }}>
              <View style={[{ justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
                <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.parentName")}</Text>
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.parentName || "-"}</Text>
              </View> 
              <View style={[{ justifyContent: "space-between", paddingVertical: 8 }, dirRow]}>
                <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.parentPhone")}</Text>
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.parentPhone || "-"}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Schedule Info */}
        <View
          style={{
            backgroundColor: "#fff",
            borderRadius: cardBorderRadius,
            padding: isSmallScreen ? 16 : 20,
            marginBottom: isSmallScreen ? 12 : 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
          }}
        >
          <View
            style={[
              { alignItems: "center", marginBottom: isSmallScreen ? 10 : 12 },
              dirRow,
            ]}
          >
            <Ionicons
              name="calendar-outline"
              size={iconSize.sm}
              color="#2563EB"
            />
            <Text
              style={[
                { fontSize: fontSize.lg, fontWeight: "bold", color: "#111827" },
                isRTL ? { marginRight: 8 } : { marginLeft: 8 },
              ]}
            >
              {t("parent.requests.scheduleInfo")}
            </Text>
          </View>
          <View style={{ gap: 8 }}>
            <View
              style={[
                {
                  justifyContent: "space-between",
                  paddingVertical: 8,
                  borderBottomWidth: 1,
                  borderBottomColor: "#f3f4f6",
                },
                dirRow,
              ]}
            >
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.requests.startDate")}
              </Text>
              <Text
                style={{
                  fontSize: fontSize.sm,
                  fontWeight: "600",
                  color: "#111827",
                }}
              >
                {data.requestedDate || "-"}
              </Text>
            </View>
            <View
              style={[
                {
                  justifyContent: "space-between",
                  paddingVertical: 8,
                  borderBottomWidth: 1,
                  borderBottomColor: "#f3f4f6",
                },
                dirRow,
              ]}
            >
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.requests.endDate")}
              </Text>
              <Text
                style={{
                  fontSize: fontSize.sm,
                  fontWeight: "600",
                  color: "#111827",
                }}
              >
                {data.requestedEndDate || "-"}
              </Text>
            </View>
            <View
              style={[
                {
                  justifyContent: "space-between",
                  paddingVertical: 8,
                  borderBottomWidth: 1,
                  borderBottomColor: "#f3f4f6",
                },
                dirRow,
              ]}
            >
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.requests.timeFrom")}
              </Text>
              <Text
                style={{
                  fontSize: fontSize.sm,
                  fontWeight: "600",
                  color: "#111827",
                }}
              >
                {data.requestedTime || "-"}
              </Text>
            </View>
            <View
              style={[
                { justifyContent: "space-between", paddingVertical: 8 },
                dirRow,
              ]}
            >
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.requests.timeTo")}
              </Text>
              <Text
                style={{
                  fontSize: fontSize.sm,
                  fontWeight: "600",
                  color: "#111827",
                }}
              >
                {data.requestedTimeTo || "-"}
              </Text>
            </View>
          </View>
        </View>

        {/* Session Info */}
        <View style={{ backgroundColor: "#fff", borderRadius: cardBorderRadius, padding: isSmallScreen ? 16 : 20, marginBottom: isSmallScreen ? 12 : 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
          <View style={[{ alignItems: "center", marginBottom: isSmallScreen ? 10 : 12 }, dirRow]}>
            <Ionicons name="fitness-outline" size={iconSize.sm} color="#2563EB" />
            <Text style={[{ fontSize: fontSize.lg, fontWeight: "bold", color: "#111827" }, isRTL ? { marginRight: 8 } : { marginLeft: 8 }]}>
              {t("parent.requests.sessionInfo")}
            </Text>
          </View>
          <View style={{ gap: 8 }}>
            <View style={[{ justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.sessionType")}</Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.sessionType || "-"}</Text>
            </View>
            {data.location ? (
              <View style={[{ justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
                <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.location")}</Text>
                <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.location}</Text>
              </View>
            ) : null}
            <View style={[{ justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: data.trainerName ? 1 : 0, borderBottomColor: "#f3f4f6" }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.duration")}</Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{formatDuration()}</Text>
            </View>
            {/* <View style={[{ justifyContent: "space-between", paddingVertical: 8 }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.trainer")}</Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>
                {data.trainerName || t("parent.requests.notAssigned")}
              </Text>
            </View> 
            <View style={[{ justifyContent: "space-between", paddingVertical: 8 }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>{t("parent.requests.preferredTrainerId")}</Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>{data.preferredTrainerId || "-"}</Text>
            </View> */}
          </View>
        </View>

        {/* Notes / Requirements */}
        {data.notes && (
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: cardBorderRadius,
              padding: isSmallScreen ? 16 : 20,
              marginBottom: isSmallScreen ? 12 : 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 2,
              elevation: 1,
            }}
          >
            <View
              style={[
                { alignItems: "center", marginBottom: isSmallScreen ? 10 : 12 },
                dirRow,
              ]}
            >
              <Ionicons
                name="list-outline"
                size={iconSize.sm}
                color="#2563EB"
              />
              <Text
                style={[
                  {
                    fontSize: fontSize.lg,
                    fontWeight: "bold",
                    color: "#111827",
                  },
                  isRTL ? { marginRight: 8 } : { marginLeft: 8 },
                ]}
              >
                {t("parent.requests.requirements")}
              </Text>
            </View>
            <Text
              style={[
                {
                  fontSize: fontSize.sm,
                  color: "#374151",
                  lineHeight: isSmallScreen ? 20 : 24,
                },
                alignText,
              ]}
            >
              {data.notes}
            </Text>
          </View>
        )}

        {/* Admin Notes */}
        {data.adminNotes ? (
          <View
            style={{
              backgroundColor: "#f0fdf4",
              borderRadius: cardBorderRadius,
              padding: isSmallScreen ? 16 : 20,
              marginBottom: isSmallScreen ? 12 : 16,
              borderWidth: 1,
              borderColor: "#a7f3d0",
            }}
          >
            <View
              style={[
                { alignItems: "center", marginBottom: isSmallScreen ? 8 : 10 },
                dirRow,
              ]}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={iconSize.sm}
                color="#059669"
              />
              <Text
                style={[
                  {
                    fontSize: fontSize.base,
                    fontWeight: "bold",
                    color: "#059669",
                  },
                  isRTL ? { marginRight: 8 } : { marginLeft: 8 },
                ]}
              >
                {t("parent.requests.adminNote")}
              </Text>
            </View>
            <Text
              style={[
                {
                  fontSize: fontSize.sm,
                  color: "#374151",
                  lineHeight: isSmallScreen ? 20 : 24,
                },
                alignText,
              ]}
            >
              {data.adminNotes}
            </Text>
          </View>
        ) : null}

        {/* Timestamps */}
        <View
          style={{
            backgroundColor: "#fff",
            borderRadius: cardBorderRadius,
            padding: isSmallScreen ? 16 : 20,
            marginBottom: isSmallScreen ? 12 : 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
          }}
        >
          <View
            style={[
              { alignItems: "center", marginBottom: isSmallScreen ? 10 : 12 },
              dirRow,
            ]}
          >
            <Ionicons name="time-outline" size={iconSize.sm} color="#2563EB" />
            <Text
              style={[
                { fontSize: fontSize.lg, fontWeight: "bold", color: "#111827" },
                isRTL ? { marginRight: 8 } : { marginLeft: 8 },
              ]}
            >
              {t("parent.requests.timestamps")}
            </Text>
          </View>
          <View style={{ gap: 8 }}>
            {data.createdAt && (
              <View
                style={[
                  {
                    justifyContent: "space-between",
                    paddingVertical: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: "#f3f4f6",
                  },
                  dirRow,
                ]}
              >
                <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                  {t("parent.requests.createdAt")}
                </Text>
                <Text
                  style={{
                    fontSize: fontSize.sm,
                    fontWeight: "600",
                    color: "#111827",
                  }}
                >
                  {new Date(data.createdAt).toLocaleString()}
                </Text>
              </View>
            )}
            {data.updatedAt && (
              <View
                style={[
                  { justifyContent: "space-between", paddingVertical: 8 },
                  dirRow,
                ]}
              >
                <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                  {t("parent.requests.updatedAt")}
                </Text>
                <Text
                  style={{
                    fontSize: fontSize.sm,
                    fontWeight: "600",
                    color: "#111827",
                  }}
                >
                  {new Date(data.updatedAt).toLocaleString()}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Cancel Button */}
        {data.status === "pending" && (
          <TouchableOpacity
            style={{
              backgroundColor: "#ef4444",
              borderRadius: isSmallScreen ? 10 : 12,
              paddingVertical: isSmallScreen ? 14 : 16,
              alignItems: "center",
              opacity: cancelling ? 0.6 : 1,
            }}
            onPress={handleCancel}
            disabled={cancelling}
          >
            {cancelling ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "bold",
                  fontSize: fontSize.base,
                }}
              >
                {t("parent.requests.cancelRequest")}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
