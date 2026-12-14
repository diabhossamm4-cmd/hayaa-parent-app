/**
 * Programs & Progress Screen
 * Jira: Parent App – Browse Programs & Rate Sessions
 * Browse training programs, view sessions, and rate attended sessions
 */

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "../../src/hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import {
  clearSelectedProgram,
  clearSelectedSession,
  deleteSessionRating,
  fetchPrograms,
  fetchRatingDetails,
  fetchSessionDetails,
  fetchSessionRatings,
  selectDeletingRating,
  selectLoadingRatingDetails,
  selectLoadingSessionRatings,
  selectProgramDetailsLoading,
  selectProgramFromList,
  selectPrograms,
  selectProgramsError,
  selectProgramsLoading,
  selectSelectedClientProgram,
  selectSelectedProgram,
  selectSelectedRatingDetails,
  selectSelectedSession,
  selectSessionLoading,
  selectSessionRatings,
  selectSubmittingRating,
  submitSessionRating,
  updateSessionRating,
  type Program,
  type Session,
} from "../../src/store/slices/programsSlice";

type ViewMode = "programs" | "program-details" | "session-details";

export default function ProgressScreen() {
  const { i18n } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isSmallScreen, padding, fontSize, iconSize, cardBorderRadius } =
    useResponsive();

  // RTL Support
  const isRTL = i18n.language?.startsWith("ar");
  const dirRow = {
    flexDirection: isRTL ? ("row-reverse" as const) : ("row" as const),
  };
  const alignText = {
    textAlign: isRTL ? ("right" as const) : ("left" as const),
  };
  const marginStart = isRTL ? { marginRight: 12 } : { marginLeft: 12 };
  const responsiveStack = {
    flexDirection: isSmallScreen ? ("column" as const) : dirRow.flexDirection,
  };
  const compactCardGap = isSmallScreen ? 12 : 16;

  // Local state
  const [viewMode, setViewMode] = useState<ViewMode>("programs");
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingModalMode, setRatingModalMode] = useState<"create" | "edit">(
    "create",
  );
  const [selectedRating, setSelectedRating] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [showAllRatingsModal, setShowAllRatingsModal] = useState(false);
  const [showRatingDetailsModal, setShowRatingDetailsModal] = useState(false);

  // Redux state
  const programs = useAppSelector(selectPrograms);
  const selectedProgram = useAppSelector(selectSelectedProgram);
  const selectedClientProgram = useAppSelector(selectSelectedClientProgram);
  const selectedSession = useAppSelector(selectSelectedSession);
  const isLoading = useAppSelector(selectProgramsLoading);
  const isLoadingDetails = useAppSelector(selectProgramDetailsLoading);
  const isLoadingSession = useAppSelector(selectSessionLoading);
  const isSubmittingRating = useAppSelector(selectSubmittingRating);
  const isDeletingRating = useAppSelector(selectDeletingRating);
  const sessionRatings = useAppSelector(selectSessionRatings);
  const loadingSessionRatings = useAppSelector(selectLoadingSessionRatings);
  const selectedRatingDetails = useAppSelector(selectSelectedRatingDetails);
  const loadingRatingDetails = useAppSelector(selectLoadingRatingDetails);
  const error = useAppSelector(selectProgramsError);

  useEffect(() => {
    dispatch(fetchPrograms());
  }, [dispatch]);

  const handleRefresh = useCallback(() => {
    if (viewMode === "programs") {
      dispatch(fetchPrograms());
    } else if (viewMode === "program-details" && selectedProgram) {
      // Just refresh programs list (no single program endpoint exists)
      dispatch(fetchPrograms());
    } else if (viewMode === "session-details" && selectedSession) {
      dispatch(
        fetchSessionDetails({
          sessionId: selectedSession.id,
          existingSession: selectedSession,
        }),
      );
    }
  }, [dispatch, viewMode, selectedProgram, selectedSession]);

  const handleProgramPress = (program: Program) => {
    // Use local selection (backend doesn't have /programms/{id} endpoint)
    dispatch(selectProgramFromList(program.id));
    setViewMode("program-details");
  };

  const handleSessionPress = (session: Session) => {
    // Pass existing session to preserve rating data (API doesn't always return it)
    dispatch(
      fetchSessionDetails({ sessionId: session.id, existingSession: session }),
    );
    setViewMode("session-details");
  };

  const handleBack = () => {
    if (viewMode === "session-details") {
      dispatch(clearSelectedSession());
      setViewMode("program-details");
    } else if (viewMode === "program-details") {
      dispatch(clearSelectedProgram());
      setViewMode("programs");
    } else {
      router.back();
    }
  };

  const handleRateSession = () => {
    setRatingModalMode("create");
    setSelectedRating(0);
    setRatingComment("");
    setShowRatingModal(true);
  };

  const handleEditRating = () => {
    if (!selectedSession?.rating) return;
    setRatingModalMode("edit");
    setSelectedRating(selectedSession.rating.rating);
    setRatingComment("");
    setShowRatingModal(true);
  };

  const handleDeleteRating = async () => {
    if (!selectedSession?.rating?.id) return;
    await dispatch(
      deleteSessionRating({
        ratingId: selectedSession.rating.id,
        session_id: selectedSession.id,
      }),
    );
  };

  const handleViewAllRatings = (sessionId?: string) => {
    dispatch(fetchSessionRatings(sessionId || ""));
    setShowAllRatingsModal(true);
  };

  const handleViewRatingDetails = (ratingId: string) => {
    dispatch(fetchRatingDetails(ratingId));
    setShowRatingDetailsModal(true);
  };

  const handleSubmitRating = async () => {
    if (!selectedSession || selectedRating === 0) return;

    let result;
    if (ratingModalMode === "edit" && selectedSession.rating?.id) {
      result = await dispatch(
        updateSessionRating({
          ratingId: selectedSession.rating.id,
          session_id: selectedSession.id,
          rating: selectedRating,
          comment: ratingComment.trim() || undefined,
        }),
      );
    } else {
      result = await dispatch(
        submitSessionRating({
          client_id:
            selectedClientProgram?.clientId || selectedSession.clientProgramId,
          session_id: selectedSession.id,
          rating: selectedRating,
          comment: ratingComment.trim() || undefined,
        }),
      );
    }

    if (!result.type.endsWith("/rejected")) {
      setShowRatingModal(false);
    }
  };

  const renderStars = (rating: number, interactive = false, size?: number) => {
    const starSize = size || (isSmallScreen ? 14 : 16);
    return (
      <View style={[{ gap: 4 }, dirRow]}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            disabled={!interactive}
            onPress={() => interactive && setSelectedRating(star)}
            style={{ padding: interactive ? 4 : 0 }}
          >
            <Ionicons
              name={star <= rating ? "star" : "star-outline"}
              size={interactive ? (isSmallScreen ? 32 : 40) : starSize}
              color="#F59E0B"
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const getTitle = () => {
    if (viewMode === "session-details" && selectedSession) {
      return isRTL ? "تفاصيل الجلسة" : "Session Details";
    }
    if (viewMode === "program-details" && selectedProgram) {
      return isRTL
        ? selectedProgram.nameAr || selectedProgram.name
        : selectedProgram.name;
    }
    return isRTL ? "البرامج والتقدم" : "Programs & Progress";
  };

  // ================== Programs List View ==================
  const renderProgramsList = () => (
    <>
      {/* Header Section */}
      <View style={{ marginBottom: isSmallScreen ? 20 : 24 }}>
        <View
          style={[
            {
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 8,
            },
            dirRow,
          ]}
        >
          <Text
            style={[
              {
                fontSize: isSmallScreen ? 24 : 28,
                fontWeight: "600",
                // color: "#111827",
                letterSpacing: -0.5,
              },
              alignText,
            ]}
          >
            {isRTL ? "البرامج النشطة" : "Active Programs"}
          </Text>
          {/* <TouchableOpacity
            onPress={() => handleViewAllRatings()}
            style={[
              {
                alignItems: "center",
                gap: 6,
                backgroundColor: "#fef3c7",
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 20,
              },
              dirRow,
            ]}
          >
            <Ionicons name="star" size={iconSize.sm} color="#F59E0B" />
            <Text
              style={{
                fontSize: fontSize.sm,
                color: "#92400e",
                fontWeight: "700",
              }}
            >
              {isRTL ? "جميع التقييمات" : "All Ratings"}
            </Text>
          </TouchableOpacity> */}
        </View>
        <Text
          style={[
            { fontSize: fontSize.base, color: "#6b7280", lineHeight: 22 },
            alignText,
          ]}
        >
          {isRTL
            ? "تابع رحلة أطفالك في تعلم السباحة وتطور مستوياتهم."
            : "Track your children's swimming journey and skill development."}
        </Text>
      </View>

      {isLoading && programs.length === 0 ? (
        <View
          style={{
            paddingVertical: isSmallScreen ? 60 : 80,
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : programs.length === 0 ? (
        <View
          style={{
            paddingVertical: isSmallScreen ? 60 : 80,
            alignItems: "center",
          }}
        >
          <Ionicons name="fitness-outline" size={iconSize.xl} color="#D1D5DB" />
          <Text
            style={{
              color: "#6b7280",
              textAlign: "center",
              marginTop: isSmallScreen ? 12 : 16,
              fontSize: fontSize.base,
            }}
          >
            {isRTL ? "لا توجد برامج متاحة" : "No programs available"}
          </Text>
        </View>
      ) : (
        programs.map((program) => {
          const progressPercent =
            program.progress?.overallCompletionPercent || 0;
          const sessionsConsumed = program.progress?.sessionsConsumed || 0;
          const totalSessions =
            program.totalSessions || program.sessionsCount || 0;

          return (
            <TouchableOpacity
              className="border border-gray-500 "
              key={program.id}
              style={{
                backgroundColor: "#fff",
                borderRadius: isSmallScreen ? 16 : 20,
                marginBottom: isSmallScreen ? 16 : 20,
                shadowColor: "#000",
                shadowOpacity: 0.06,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 8 },
                elevation: 3,
                overflow: "hidden",
              }}
              onPress={() => handleProgramPress(program)}
              activeOpacity={0.85}
            >
              {/* Hero Image with Status Badge */}
              <View
                style={{
                  position: "relative",
                  height: isSmallScreen ? 40 : 40,
                }}
              >
                {/* {program.imageUrl ? (
                  <Image
                    source={{ uri: program.imageUrl }}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={{
                      width: "100%",
                      height: "100%",
                      backgroundColor: "#dbeafe",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="water" size={48} color="#3b82f6" />
                  </View>
                )} */}
                {/* Status Badge */}
                <View
                  style={[
                    {
                      position: "absolute",
                      top: 12,
                      backgroundColor:
                        program.status === "active"
                          ? "#dcfce7"
                          : program.status === "completed"
                            ? "#dbeafe"
                            : "#fef3c7",
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 16,
                      alignItems: "center",
                      gap: 6,
                    },
                    isRTL ? { right: 12 } : { left: 12 },
                    dirRow,
                  ]}
                >
                  <View
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor:
                        program.status === "active"
                          ? "#16a34a"
                          : program.status === "completed"
                            ? "#2563eb"
                            : "#d97706",
                    }}
                  />
                  <Text
                    style={{
                      fontSize: fontSize.xs,
                      fontWeight: "700",
                      color:
                        program.status === "active"
                          ? "#166534"
                          : program.status === "completed"
                            ? "#1e40af"
                            : "#92400e",
                    }}
                  >
                    {program.status === "active"
                      ? isRTL
                        ? "نشط"
                        : "Active"
                      : program.status === "completed"
                        ? isRTL
                          ? "مكتمل"
                          : "Completed"
                        : program.status === "paused"
                          ? isRTL
                            ? "متوقف"
                            : "Paused"
                          : program.status}
                  </Text>
                </View>
              </View>

              {/* Content */}
              <View style={{ padding: isSmallScreen ? 16 : 20 }}>
                {/* Title & Child Info */}
                <View
                  style={[
                    {
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    },
                    dirRow,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        {
                          fontSize: isSmallScreen ? 18 : 20,
                          fontWeight: "700",
                          color: "#111827",
                          marginBottom: 8,
                        },
                        alignText,
                      ]}
                    >
                      {isRTL ? program.nameAr || program.name : program.name}
                    </Text>
                    {program.clientName && (
                      <View style={[{ alignItems: "center", gap: 8 }, dirRow]}>
                        {/* <View
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: "#dbeafe",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden",
                          }}
                        >
                          {program.clientImage ? (
                            <Image
                              source={{ uri: program.clientImage }}
                              style={{ width: 28, height: 28 }}
                            />
                          ) : (
                            <Text
                              style={{
                                fontSize: 12,
                                fontWeight: "700",
                                color: "#2563eb",
                              }}
                            >
                              {program.clientName.charAt(0)}
                            </Text>
                          )}
                        </View> */}
                        <Text
                          style={{
                            fontSize: fontSize.sm,
                            color: "#2563eb",
                            fontWeight: "600",
                          }}
                        >
                          {program.clientName}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Progress Section */}
                <View style={{ marginBottom: 16 }}>
                  <View
                    style={[
                      {
                        alignItems: isSmallScreen ? "flex-start" : "center",
                        justifyContent: "space-between",
                        marginBottom: 8,
                        gap: 6,
                        flexWrap: "wrap",
                      },
                      dirRow,
                    ]}
                  >
                    <Text
                      style={{
                        flexShrink: 1,
                        fontSize: fontSize.sm,
                        color: "#6b7280",
                        fontWeight: "500",
                      }}
                    >
                      {isRTL ? "التقدم الإجمالي" : "Overall Progress"}
                    </Text>
                    <Text
                      style={{
                        flexShrink: 1,
                        fontSize: fontSize.sm,
                        color: "#111827",
                        fontWeight: "600",
                        textAlign: isRTL ? "right" : "left",
                      }}
                    >
                      {sessionsConsumed} / {totalSessions}{" "}
                      {isRTL ? "حصة مكتملة" : "sessions completed"}
                    </Text>
                  </View>
                  {/* Progress Bar */}
                  <View
                    style={{
                      height: 10,
                      backgroundColor: "#e5e7eb",
                      borderRadius: 5,
                      overflow: "hidden",
                    }}
                  >
                    <View
                      style={{
                        height: "100%",
                        backgroundColor: "#16a34a",
                        borderRadius: 5,
                        width: `${Math.min(progressPercent, 100)}%`,
                      }}
                    />
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={[{ gap: 12 }, dirRow]}>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: "#2563eb",
                      paddingVertical: isSmallScreen ? 12 : 14,
                      borderRadius: 24,
                      alignItems: "center",
                    }}
                    onPress={() => handleProgramPress(program)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontWeight: "500",
                        fontSize: fontSize.xl,
                        textAlign: "center",
                      }}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.82}
                    >
                      {isRTL ? "تفاصيل البرنامج" : "Program Details"}
                    </Text>
                  </TouchableOpacity>
                  {/* <TouchableOpacity
                    style={{
                      width: isSmallScreen ? 44 : 48,
                      height: isSmallScreen ? 44 : 48,
                      backgroundColor: "#f3f4f6",
                      borderRadius: 24,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="trending-up"
                      size={iconSize.md}
                      color="#6b7280"
                    />
                  </TouchableOpacity> */}
                </View>
              </View>
            </TouchableOpacity>
          );
        })
      )}

      {/* Weekly Tip Card */}
      {programs.length > 0 && (
        <View
          style={{
            backgroundColor: "#1d4ed8",
            borderRadius: isSmallScreen ? 20 : 24,
            padding: isSmallScreen ? 20 : 24,
            marginTop: isSmallScreen ? 8 : 12,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <View style={{ position: "relative", zIndex: 10 }}>
            <View style={[{ marginBottom: 12 }, dirRow]}>
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.2)",
                  paddingHorizontal: 12,
                  paddingVertical: 4,
                  borderRadius: 16,
                }}
              >
                <Text
                  style={{
                    fontSize: fontSize.xs,
                    color: "#fff",
                    fontWeight: "700",
                  }}
                >
                  {isRTL ? "نصيحة الأسبوع" : "Tip of the Week"}
                </Text>
              </View>
            </View>
            <Text
              style={[
                {
                  fontSize: isSmallScreen ? 20 : 22,
                  fontWeight: "700",
                  color: "#fff",
                  marginBottom: 8,
                },
                alignText,
              ]}
            >
              {isRTL
                ? "شجع طفلك على حب الماء"
                : "Encourage your child to love water"}
            </Text>
            {/* <Text
              style={[
                {
                  fontSize: fontSize.sm,
                  color: "rgba(255,255,255,0.85)",
                  lineHeight: 22,
                },
                alignText,
              ]}
            >
              {isRTL
                ? "أظهرت الدراسات أن التشجيع الإيجابي في المراحل الأولى يزيد من سرعة تعلم المهارات المائية بنسبة 40%."
                : "Studies show that positive encouragement in early stages increases water skill learning speed by 40%."}
            </Text> */}
          </View>
          {/* Decorative blur */}
          <View
            style={{
              position: "absolute",
              bottom: -40,
              left: -40,
              width: 120,
              height: 120,
              backgroundColor: "rgba(96,165,250,0.3)",
              borderRadius: 60,
            }}
          />
        </View>
      )}
    </>
  );

  // ================== Program Details View ==================
  const renderProgramDetails = () => {
    if (isLoadingDetails) {
      return (
        <View
          style={{
            paddingVertical: isSmallScreen ? 60 : 80,
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      );
    }

    if (!selectedProgram) return null;

    const sessionDate = (dateStr: string) => {
      const date = new Date(dateStr);
      return {
        day: date.getDate(),
        month: date.toLocaleDateString(isRTL ? "ar-SA" : "en-US", {
          month: "short",
        }),
        weekday: date.toLocaleDateString(isRTL ? "ar-SA" : "en-US", {
          weekday: "long",
        }),
      };
    };

    return (
      <>
        {/* Hero Section with Gradient */}
        <View
          className="border border-gray-400 "
          style={{
            backgroundColor: "#1d4ed8",
            borderRadius: isSmallScreen ? 16 : 20,
            overflow: "hidden",
            marginBottom: isSmallScreen ? 20 : 24,
            position: "relative",
            minHeight: isSmallScreen ? 166 : 180,
          }}
        >
          {/* {selectedProgram.imageUrl ? (
            <Image
              // source={{ uri: selectedProgram.imageUrl }}
              // style={{ position: "absolute", width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          ) : (
            <View
              style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                backgroundColor: "#1d4ed8",
              }}
            />
          )} */}
          {/* Gradient Overlay */}
          {/* <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "70%",
              backgroundColor: "rgba(0,0,0,0.18)",
            }}
          /> */}
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              padding: isSmallScreen ? 20 : 24,
              backgroundColor: "rgba(0,0,0,0.5)",
            }}
          >
            {/* Level Badge */}
            {/* <View style={[{ marginBottom: 12 }, dirRow]}>
              <View
                style={[
                  {
                    backgroundColor: "#2563eb",
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    alignItems: "center",
                    gap: 6,
                  },
                  dirRow,
                ]}
              >
                <Ionicons name="water" size={14} color="#fff" />
                <Text
                  style={{
                    fontSize: fontSize.xs,
                    fontWeight: "700",
                    color: "#fff",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  {isRTL ? "المستوى الأول" : "Level 1"}
                </Text>
              </View>
            </View> */}
            <Text
              style={[
                {
                  fontSize: isSmallScreen ? 22 : 26,
                  fontWeight: "800",
                  color: "#fff",
                  marginBottom: 8,
                  lineHeight: isSmallScreen ? 30 : 34,
                  flexShrink: 1,
                },
                alignText,
              ]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.82}
            >
              {isRTL
                ? selectedProgram.nameAr || selectedProgram.name
                : selectedProgram.name}
            </Text>
            <Text
              style={[
                {
                  fontSize: fontSize.sm,
                  color: "rgba(255,255,255,0.85)",
                  lineHeight: 22,
                },
                alignText,
              ]}
              numberOfLines={2}
            >
              {isRTL
                ? selectedProgram.descriptionAr || selectedProgram.description
                : selectedProgram.description}
            </Text>
          </View>
        </View>

        {/* Bento Info Cards */}
        <View
          style={[
            {
              gap: compactCardGap,
              marginBottom: isSmallScreen ? 24 : 32,
              alignItems: "stretch",
            },
            responsiveStack,
          ]}
        >
          {/* Price Card */}
          <View
            style={{
              flex: 1,
              backgroundColor: "#1d4ed8",
              borderRadius: isSmallScreen ? 16 : 20,
              padding: isSmallScreen ? 16 : 24,
            }}
          >
            <Text
              style={{
                fontSize: fontSize.sm,
                color: "rgba(255,255,255,0.7)",
                marginBottom: 4,
              }}
            >
              {isRTL ? "الرسوم الدراسية" : "Course Fee"}
            </Text>
            <Text
              style={{
                fontSize: isSmallScreen ? 28 : 32,
                fontWeight: "900",
                color: "#fff",
              }}
            >
              {selectedProgram.price}{" "}
              <Text style={{ fontSize: fontSize.base }}>AED</Text>
            </Text>
            <View
              style={{
                marginTop: 12,
                paddingTop: 12,
                borderTopWidth: 1,
                borderTopColor: "rgba(255,255,255,0.2)",
              }}
            >
              <Text
                style={{
                  fontSize: fontSize.xs,
                  color: "rgba(255,255,255,0.6)",
                }}
              >
                {isRTL ? "شامل جميع الأدوات" : "Includes all equipment"}
              </Text>
            </View>
          </View>
          {/* Duration Card */}
          <View
            style={{
              flex: 1,
              backgroundColor: "#dcfce7",
              borderRadius: isSmallScreen ? 16 : 20,
              padding: isSmallScreen ? 16 : 24,
            }}
          >
            <Text
              style={{
                fontSize: fontSize.sm,
                color: "#166534",
                marginBottom: 4,
              }}
            >
              {isRTL ? "مدة البرنامج" : "Duration"}
            </Text>
            <Text
              style={{
                fontSize: isSmallScreen ? 24 : 28,
                fontWeight: "700",
                color: "#166534",
              }}
            >
              {selectedProgram.sessions.length}{" "}
              <Text style={{ fontSize: fontSize.base }}>
                {isRTL ? "جلسة" : "Sessions"}
              </Text>
            </Text>
            <View
              style={[{ marginTop: 12, alignItems: "center", gap: 6 }, dirRow]}
            >
              <Ionicons name="calendar-outline" size={14} color="#166534" />
              <Text
                style={{
                  fontSize: fontSize.xs,
                  color: "#166534",
                  fontWeight: "600",
                }}
              >
                {selectedProgram.duration
                  ? `${selectedProgram.duration} ${isRTL ? "أسبوع" : "weeks"}`
                  : isRTL
                    ? "مدة غير محددة"
                    : "Duration not specified"}
              </Text>
            </View>
          </View>
        </View>

        {/* Sessions Section Header */}
        <View
          style={[
            {
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: isSmallScreen ? 16 : 20,
            },
            dirRow,
          ]}
        >
          <View>
            <Text
              style={[
                {
                  fontSize: isSmallScreen ? 20 : 24,
                  fontWeight: "500",
                  color: "#111827",
                },
                alignText,
              ]}
            >
              {isRTL ? "جدول الحصص التدريبية" : "Training Sessions"}
            </Text>
            <Text
              style={[
                { fontSize: fontSize.sm, color: "#6b7280", marginTop: 4 },
                alignText,
              ]}
            >
              {isRTL
                ? "تتبع تقدم طفلك في الجلسات"
                : "Track your child's session progress"}
            </Text>
          </View>
        </View>

        {/* Sessions List */}
        {selectedProgram.sessions.length === 0 ? (
          <View
            style={{
              paddingVertical: isSmallScreen ? 40 : 60,
              alignItems: "center",
            }}
          >
            <Ionicons
              name="calendar-outline"
              size={iconSize.xl}
              color="#D1D5DB"
            />
            <Text
              style={{
                color: "#6b7280",
                textAlign: "center",
                marginTop: isSmallScreen ? 12 : 16,
                fontSize: fontSize.base,
              }}
            >
              {isRTL ? "لا توجد جلسات" : "No sessions available"}
            </Text>
          </View>
        ) : (
          selectedProgram.sessions.map((session, index) => {
            const dateInfo = sessionDate(session.sessionDate);
            const isCompleted = session.status === "completed";
            const hasRating = !!session.rating;

            return (
              <TouchableOpacity
                className="border border-black/40 "
                key={session.id}
                style={{
                  backgroundColor: isCompleted ? "#f9fafb" : "#fff",
                  borderRadius: isSmallScreen ? 16 : 20,
                  padding: isSmallScreen ? 16 : 20,
                  marginBottom: isSmallScreen ? 12 : 16,
                  shadowColor: "#000",
                  shadowOpacity: isCompleted ? 0.02 : 0.06,
                  shadowRadius: 8,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: isCompleted ? 1 : 2,
                }}
                onPress={() => handleSessionPress(session)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    {
                      alignItems: isSmallScreen ? "stretch" : "center",
                      justifyContent: "space-between",
                      gap: isSmallScreen ? 12 : 16,
                    },
                    isSmallScreen ? responsiveStack : dirRow,
                  ]}
                >
                  {/* Date Card */}
                  <View
                    style={[
                      {
                        alignItems: "center",
                        gap: isSmallScreen ? 10 : 16,
                        flex: 1,
                        minWidth: 0,
                      },
                      dirRow,
                    ]}
                  >
                    <View
                      style={{
                        width: isSmallScreen ? 56 : 64,
                        height: isSmallScreen ? 56 : 64,
                        borderRadius: isSmallScreen ? 14 : 16,
                        backgroundColor: isCompleted ? "#e5e7eb" : "#dbeafe",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: fontSize.xs,
                          fontWeight: "700",
                          color: isCompleted ? "#6b7280" : "#2563eb",
                        }}
                      >
                        {dateInfo.month}
                      </Text>
                      <Text
                        style={{
                          fontSize: isSmallScreen ? 20 : 24,
                          fontWeight: "900",
                          color: isCompleted ? "#6b7280" : "#2563eb",
                        }}
                      >
                        {dateInfo.day}
                      </Text>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View
                        style={[
                          {
                            alignItems: "center",
                            gap: 8,
                            marginBottom: 4,
                            flexWrap: "wrap",
                          },
                          dirRow,
                        ]}
                      >
                        <Text
                          style={[
                            {
                              flexShrink: 1,
                              fontSize: fontSize.base,
                              fontWeight: "700",
                              color: isCompleted ? "#6b7280" : "#111827",
                            },
                            alignText,
                          ]}
                        >
                          {dateInfo.weekday}
                        </Text>
                        {/* Status Badge */}
                        <View
                          style={{
                            backgroundColor: isCompleted
                              ? "#e5e7eb"
                              : session.status === "cancelled"
                                ? "#fef2f2"
                                : session.status === "rescheduled"
                                  ? "#fef3c7"
                                  : "#dbeafe",
                            paddingHorizontal: 8,
                            paddingVertical: 2,
                            borderRadius: 10,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 10,
                              fontWeight: "700",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                              color: isCompleted
                                ? "#6b7280"
                                : session.status === "cancelled"
                                  ? "#dc2626"
                                  : session.status === "rescheduled"
                                    ? "#d97706"
                                    : "#2563eb",
                            }}
                          >
                            {session.status === "completed"
                              ? isRTL
                                ? "مكتملة"
                                : "Completed"
                              : session.status === "cancelled"
                                ? isRTL
                                  ? "ملغاة"
                                  : "Cancelled"
                                : session.status === "rescheduled"
                                  ? isRTL
                                    ? "معاد جدولتها"
                                    : "Rescheduled"
                                  : isRTL
                                    ? "مجدولة"
                                    : "Scheduled"}
                          </Text>
                        </View>
                      </View>
                      <View
                        style={[
                          {
                            alignItems: "center",
                            gap: 12,
                            flexWrap: "wrap",
                          },
                          dirRow,
                        ]}
                      >
                        <View
                          style={[{ alignItems: "center", gap: 4 }, dirRow]}
                        >
                          <Ionicons
                            name="time-outline"
                            size={14}
                            color="#9ca3af"
                          />
                          <Text
                            style={{ fontSize: fontSize.sm, color: "#9ca3af" }}
                          >
                            {session.startTime.substring(0, 5)}
                          </Text>
                        </View>
                        <View
                          style={[{ alignItems: "center", gap: 4 }, dirRow]}
                        >
                          <Ionicons
                            name={
                              session.sessionType === "private"
                                ? "person-outline"
                                : "people-outline"
                            }
                            size={14}
                            color="#9ca3af"
                          />
                          <Text
                            style={{ fontSize: fontSize.sm, color: "#9ca3af" }}
                          >
                            {session.sessionType === "private"
                              ? isRTL
                                ? "خاصة"
                                : "Private"
                              : isRTL
                                ? "جماعية"
                                : "Group"}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Right Side - Rating or Action */}
                  <View
                    style={{
                      alignItems: isSmallScreen
                        ? isRTL
                          ? "flex-end"
                          : "flex-start"
                        : "flex-end",
                      alignSelf: isSmallScreen ? "stretch" : "auto",
                    }}
                  >
                    {hasRating ? (
                      <View style={[{ gap: 2 }, dirRow]}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Ionicons
                            key={star}
                            name={
                              star <= (session.rating?.rating || 0)
                                ? "star"
                                : "star-outline"
                            }
                            size={isSmallScreen ? 16 : 18}
                            color="#F59E0B"
                          />
                        ))}
                      </View>
                    ) : isCompleted ? (
                      <View
                        style={{
                          borderWidth: 2,
                          borderColor: "#b4c5ff",
                          paddingHorizontal: 14,
                          paddingVertical: 8,
                          borderRadius: 20,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: fontSize.sm,
                            fontWeight: "700",
                            color: "#2563eb",
                            textAlign: "center",
                          }}
                        >
                          {isRTL ? "قيم الحصة" : "Rate"}
                        </Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={{
                          backgroundColor: "#2563eb",
                          paddingHorizontal: 16,
                          paddingVertical: 10,
                          borderRadius: 20,
                          shadowColor: "#2563eb",
                          shadowOpacity: 0.3,
                          shadowRadius: 8,
                          shadowOffset: { width: 0, height: 4 },
                          elevation: 4,
                          alignSelf: isSmallScreen ? "stretch" : "auto",
                          alignItems: "center",
                        }}
                        onPress={() => handleSessionPress(session)}
                      >
                        <Text
                          style={{
                            fontSize: fontSize.sm,
                            fontWeight: "700",
                            color: "#fff",
                          }}
                        >
                          {isRTL ? "عرض التفاصيل" : "View Details"}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {/* Instructor Contact Callout */}
        {/* <View
          style={{
            backgroundColor: "#dbeafe",
            borderRadius: isSmallScreen ? 16 : 20,
            padding: isSmallScreen ? 20 : 24,
            marginTop: isSmallScreen ? 8 : 12,
            position: "relative",
            overflow: "hidden",
            borderLeftWidth: 6,
            borderLeftColor: "#2563eb",
          }}
        >
          <View style={{ position: "relative", zIndex: 10 }}>
            <Text
              style={[
                {
                  fontSize: isSmallScreen ? 18 : 20,
                  fontWeight: "800",
                  color: "#1e40af",
                  marginBottom: 8,
                },
                alignText,
              ]}
            >
              {isRTL
                ? "هل لديك استفسار عن الحصة القادمة؟"
                : "Have questions about the next session?"}
            </Text>
            <Text
              style={[
                {
                  fontSize: fontSize.sm,
                  color: "#3b82f6",
                  lineHeight: 22,
                  marginBottom: 16,
                },
                alignText,
              ]}
            >
              {isRTL
                ? "يمكنك التواصل مباشرة مع المدرب لمناقشة احتياجات طفلك الخاصة قبل بدء الجلسة."
                : "Contact the trainer directly to discuss your child's specific needs before the session."}
            </Text>
            {(() => {
              const trainerSession = selectedProgram.sessions.find(
                (s) => s.trainer?.phone,
              );
              const trainerPhone = trainerSession?.trainer?.phone;
              const trainerName = trainerSession?.trainer?.name;
              if (!trainerPhone) return null;
              return (
                <View style={{ alignSelf: isRTL ? "flex-end" : "flex-start" }}>
                  {trainerName && (
                    <Text
                      style={[
                        {
                          fontSize: fontSize.sm,
                          color: "#1e40af",
                          fontWeight: "600",
                          marginBottom: 6,
                        },
                        alignText,
                      ]}
                    >
                      {trainerName}
                    </Text>
                  )}
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`tel:${trainerPhone}`)}
                    style={[
                      {
                        backgroundColor: "#fff",
                        paddingHorizontal: 20,
                        paddingVertical: 12,
                        borderRadius: 24,
                        alignItems: "center",
                        gap: 8,
                        shadowColor: "#000",
                        shadowOpacity: 0.05,
                        shadowRadius: 8,
                        shadowOffset: { width: 0, height: 2 },
                        elevation: 2,
                      },
                      dirRow,
                    ]}
                  >
                    <Ionicons name="call" size={18} color="#1e40af" />
                    <Text
                      style={{
                        fontSize: fontSize.sm,
                        fontWeight: "700",
                        color: "#1e40af",
                      }}
                    >
                      {isRTL ? "رقم التليفون: " : "Phone: "}
                      {trainerPhone}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })()}
          </View>
        </View> */}
      </>
    );
  };

  // ================== Session Details View ==================
  const renderSessionDetails = () => {
    if (isLoadingSession) {
      return (
        <View
          style={{
            paddingVertical: isSmallScreen ? 60 : 80,
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      );
    }

    if (!selectedSession) return null;

    const hasRating = !!selectedSession.rating;
    const isCompleted = selectedSession.status === "completed";
    const isCancelled = selectedSession.status === "cancelled";
    const isRescheduled = selectedSession.status === "rescheduled";

    // Helper function for status badge styling
    const getStatusBadgeStyle = () => {
      if (isCompleted)
        return {
          bg: "rgba(34,197,94,0.2)",
          color: "#22c55e",
          icon: "checkmark-circle" as const,
        };
      if (isCancelled)
        return {
          bg: "rgba(239,68,68,0.2)",
          color: "#ef4444",
          icon: "close-circle" as const,
        };
      if (isRescheduled)
        return {
          bg: "rgba(245,158,11,0.2)",
          color: "#f59e0b",
          icon: "refresh" as const,
        };
      return {
        bg: "rgba(255,255,255,0.2)",
        color: "#fff",
        icon: "time" as const,
      };
    };
    const statusStyle = getStatusBadgeStyle();

    const getStatusLabel = () => {
      if (isCompleted) return isRTL ? "تم الحضور" : "Attended";
      if (isCancelled) return isRTL ? "ملغاة" : "Cancelled";
      if (isRescheduled) return isRTL ? "معاد جدولتها" : "Rescheduled";
      return isRTL ? "مجدولة" : "Scheduled";
    };
    const sessionClients =
      selectedSession.clients && selectedSession.clients.length > 0
        ? selectedSession.clients
        : selectedSession.client
          ? [selectedSession.client]
          : [];
    const isGroupSession =
      selectedSession.sessionType === "group" || sessionClients.length > 1;

    return (
      <>
        {/* Hero Session Card */}
        <View
          style={{
            borderRadius: isSmallScreen ? 20 : 24,
            overflow: "hidden",
            marginBottom: isSmallScreen ? 20 : 24,
            position: "relative",
          }}
        >
          {/* Background Gradient */}
          <View
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              backgroundColor: isCancelled
                ? "#6b7280"
                : isRescheduled
                  ? "#d97706"
                  : "#1d4ed8",
            }}
          />
          <View
            style={{
              padding: isSmallScreen ? 24 : 32,
              position: "relative",
              zIndex: 10,
            }}
          >
            {/* Status Badge */}
            <View style={[{ marginBottom: 12 }, dirRow]}>
              <View
                style={[
                  {
                    backgroundColor: statusStyle.bg,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    alignItems: "center",
                    gap: 6,
                  },
                  dirRow,
                ]}
              >
                <Ionicons
                  name={statusStyle.icon}
                  size={14}
                  color={statusStyle.color}
                />
                <Text
                  style={{
                    fontSize: fontSize.xs,
                    fontWeight: "700",
                    color: statusStyle.color,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  {getStatusLabel()}
                </Text>
              </View>
            </View>

            {/* Session Title */}
            <Text
              style={[
                {
                  fontSize: isSmallScreen ? 24 : 28,
                  fontWeight: "800",
                  color: "#fff",
                  marginBottom: 20,
                  lineHeight: isSmallScreen ? 32 : 36,
                },
                alignText,
              ]}
            >
              {selectedSession.program?.title ||
                selectedProgram?.name ||
                (isRTL ? "جلسة تدريب السباحة" : "Swimming Training Session")}
            </Text>

            {/* Date & Time Info */}
            <View
              style={[
                {
                  gap: isSmallScreen ? 12 : 24,
                  alignItems: isSmallScreen ? "stretch" : "center",
                },
                isSmallScreen ? responsiveStack : dirRow,
              ]}
            >
              <View style={[{ alignItems: "center", gap: 10 }, dirRow]}>
                <View
                  style={{
                    backgroundColor: "rgba(255,255,255,0.2)",
                    padding: 10,
                    borderRadius: 12,
                  }}
                >
                  <Ionicons name="calendar" size={20} color="#fff" />
                </View>
                <View>
                  <Text
                    style={{
                      fontSize: fontSize.xs,
                      color: "rgba(255,255,255,0.7)",
                    }}
                  >
                    {isRTL ? "التاريخ" : "Date"}
                  </Text>
                  <Text
                    style={{
                      fontSize: fontSize.base,
                      fontWeight: "700",
                      color: "#fff",
                      flexShrink: 1,
                    }}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                  >
                    {new Date(selectedSession.sessionDate).toLocaleDateString(
                      isRTL ? "ar-SA" : "en-US",
                      { day: "numeric", month: "long", year: "numeric" },
                    )}
                  </Text>
                </View>
              </View>
              <View style={[{ alignItems: "center", gap: 10 }, dirRow]}>
                <View
                  style={{
                    backgroundColor: "rgba(255,255,255,0.2)",
                    padding: 10,
                    borderRadius: 12,
                  }}
                >
                  <Ionicons name="time" size={20} color="#fff" />
                </View>
                <View>
                  <Text
                    style={{
                      fontSize: fontSize.xs,
                      color: "rgba(255,255,255,0.7)",
                    }}
                  >
                    {isRTL ? "الوقت" : "Time"}
                  </Text>
                  <Text
                    style={{
                      fontSize: fontSize.base,
                      fontWeight: "700",
                      color: "#fff",
                      flexShrink: 1,
                    }}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                  >
                    {selectedSession.startTime.substring(0, 5)}{" "}
                    {isRTL ? "مساءً" : "PM"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          {/* Decorative blur */}
          <View
            style={{
              position: "absolute",
              bottom: -30,
              left: -30,
              width: 100,
              height: 100,
              backgroundColor: "rgba(255,255,255,0.1)",
              borderRadius: 50,
            }}
          />
        </View>

        {/* Rating Status Card (if already rated) */}
        {hasRating && (
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: isSmallScreen ? 16 : 20,
              padding: isSmallScreen ? 20 : 24,
              marginBottom: isSmallScreen ? 16 : 20,
              shadowColor: "#000",
              shadowOpacity: 0.06,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 3,
              borderLeftWidth: 4,
              borderLeftColor:
                selectedSession.rating?.status === "published"
                  ? "#22c55e"
                  : selectedSession.rating?.status === "pending"
                    ? "#f59e0b"
                    : "#ef4444",
            }}
          >
            {/* Header with Stars */}
            <View
              style={[
                {
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 16,
                },
                dirRow,
              ]}
            >
              <Text
                style={[
                  {
                    fontSize: fontSize.lg,
                    fontWeight: "700",
                    color: "#111827",
                  },
                  alignText,
                ]}
              >
                {isRTL ? "تقييمك للجلسة" : "Your Session Rating"}
              </Text>
              <View style={[{ gap: 2 }, dirRow]}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Ionicons
                    key={star}
                    name={
                      star <= (selectedSession.rating?.rating || 0)
                        ? "star"
                        : "star-outline"
                    }
                    size={isSmallScreen ? 20 : 24}
                    color="#F59E0B"
                  />
                ))}
              </View>
            </View>

            {/* Status Message */}
            <View
              style={[
                {
                  backgroundColor:
                    selectedSession.rating?.status === "published"
                      ? "rgba(34,197,94,0.1)"
                      : selectedSession.rating?.status === "pending"
                        ? "rgba(245,158,11,0.1)"
                        : "rgba(239,68,68,0.1)",
                  padding: 14,
                  borderRadius: 12,
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 16,
                },
                dirRow,
              ]}
            >
              <Ionicons
                name={
                  selectedSession.rating?.status === "published"
                    ? "checkmark-circle"
                    : selectedSession.rating?.status === "pending"
                      ? "time"
                      : "close-circle"
                }
                size={20}
                color={
                  selectedSession.rating?.status === "published"
                    ? "#16a34a"
                    : selectedSession.rating?.status === "pending"
                      ? "#d97706"
                      : "#dc2626"
                }
              />
              <Text
                style={{
                  fontSize: fontSize.sm,
                  color:
                    selectedSession.rating?.status === "published"
                      ? "#166534"
                      : selectedSession.rating?.status === "pending"
                        ? "#92400e"
                        : "#b91c1c",
                  fontWeight: "600",
                }}
              >
                {selectedSession.rating?.status === "published"
                  ? isRTL
                    ? "تم نشر التقييم"
                    : "Rating published"
                  : selectedSession.rating?.status === "pending"
                    ? isRTL
                      ? "التقييم قيد المراجعة"
                      : "Rating pending review"
                    : isRTL
                      ? "التقييم مخفي"
                      : "Rating hidden"}
              </Text>
            </View>

            {/* Comment (if exists) */}
            {selectedSession.rating?.comment && (
              <View
                style={{
                  backgroundColor: "#f9fafb",
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 16,
                }}
              >
                <Text
                  style={[
                    {
                      fontSize: fontSize.xs,
                      color: "#6b7280",
                      textTransform: "uppercase",
                      marginBottom: 6,
                    },
                    alignText,
                  ]}
                >
                  {isRTL ? "تعليقك" : "Your Comment"}
                </Text>
                <Text
                  style={[
                    {
                      fontSize: fontSize.sm,
                      color: "#374151",
                      lineHeight: 22,
                    },
                    alignText,
                  ]}
                >
                  {selectedSession.rating.comment}
                </Text>
              </View>
            )}

            {/* Edit & Delete Actions - Only for pending status */}
            {selectedSession.rating?.status === "pending" && (
              <View
                style={[
                  { gap: 12, alignItems: "stretch" },
                  isSmallScreen ? responsiveStack : dirRow,
                ]}
              >
                <TouchableOpacity
                  onPress={handleEditRating}
                  style={[
                    {
                      flex: 1,
                      paddingVertical: 14,
                      borderRadius: 24,
                      borderWidth: 1.5,
                      borderColor: "#c3c6d7",
                      alignItems: "center",
                      gap: 8,
                    },
                    dirRow,
                    { justifyContent: "center" },
                  ]}
                >
                  <Ionicons name="create-outline" size={18} color="#2563eb" />
                  <Text
                    style={{
                      color: "#2563eb",
                      fontWeight: "700",
                      fontSize: fontSize.sm,
                    }}
                  >
                    {isRTL ? "تعديل" : "Edit"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDeleteRating}
                  disabled={isDeletingRating}
                  style={[
                    {
                      flex: 1,
                      paddingVertical: 14,
                      borderRadius: 24,
                      borderWidth: 1.5,
                      borderColor: "rgba(239,68,68,0.3)",
                      alignItems: "center",
                      gap: 8,
                    },
                    dirRow,
                    { justifyContent: "center" },
                  ]}
                >
                  {isDeletingRating ? (
                    <ActivityIndicator size="small" color="#dc2626" />
                  ) : (
                    <>
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color="#dc2626"
                      />
                      <Text
                        style={{
                          color: "#dc2626",
                          fontWeight: "700",
                          fontSize: fontSize.sm,
                        }}
                      >
                        {isRTL ? "حذف" : "Delete"}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Session Details Bento Grid */}
        <View
          style={[
            {
              gap: compactCardGap,
              marginBottom: isSmallScreen ? 16 : 20,
              alignItems: "stretch",
            },
            isSmallScreen ? responsiveStack : dirRow,
          ]}
        >
          {/* Trainer Card */}
          <View
            style={{
              flex: 1,
              backgroundColor: "#f3f4f6",
              borderRadius: isSmallScreen ? 16 : 20,
              padding: isSmallScreen ? 16 : 20,
              minWidth: 0,
            }}
          >
            <Ionicons name="person" size={22} color="#2563eb" />
            <Text
              style={{
                fontSize: fontSize.xs,
                color: "#6b7280",
                marginTop: 8,
                marginBottom: 4,
              }}
            >
              {isRTL ? "المدرب" : "Trainer"}
            </Text>
            <Text
              style={{
                fontSize: fontSize.base,
                fontWeight: "700",
                color: "#111827",
              }}
            >
              {(isRTL
                ? selectedSession.trainer?.nameAr ||
                  selectedSession.trainer?.name
                : selectedSession.trainer?.name) ||
                (isRTL ? "غير محدد" : "Not assigned")}
            </Text>
          </View>
          {/* Location Card */}
          <View
            style={{
              flex: 1,
              backgroundColor: "#f3f4f6",
              borderRadius: isSmallScreen ? 16 : 20,
              padding: isSmallScreen ? 16 : 20,
              minWidth: 0,
            }}
          >
            <Ionicons name="location" size={22} color="#2563eb" />
            <Text
              style={{
                fontSize: fontSize.xs,
                color: "#6b7280",
                marginTop: 8,
                marginBottom: 4,
              }}
            >
              {isRTL ? "الموقع" : "Location"}
            </Text>
            <Text
              style={{
                fontSize: fontSize.base,
                fontWeight: "700",
                color: "#111827",
              }}
            >
              {isRTL
                ? selectedSession.facility?.name?.ar ||
                  selectedSession.facility?.name?.en ||
                  "غير محدد"
                : selectedSession.facility?.name?.en ||
                  selectedSession.facility?.name?.ar ||
                  "Not specified"}
            </Text>
            {selectedSession.facility?.type && (
              <View style={[{ alignItems: "center", gap: 4, marginTop: 6 }, dirRow]}>
                <Ionicons
                  name={selectedSession.facility.type === "indoor" ? "home-outline" : "sunny-outline"}
                  size={13}
                  color="#6b7280"
                />
                <Text style={{ fontSize: fontSize.xs, color: "#6b7280" }}>
                  {selectedSession.facility.type === "indoor"
                    ? isRTL ? "داخلي" : "Indoor"
                    : isRTL ? "خارجي" : "Outdoor"}
                </Text>
              </View>
            )}
            {(selectedSession.facility?.address?.en || selectedSession.facility?.address?.ar) && (
              <Text
                style={[{ fontSize: fontSize.xs, color: "#9ca3af", marginTop: 4 }, alignText]}
                numberOfLines={2}
              >
                {isRTL
                  ? selectedSession.facility?.address?.ar || selectedSession.facility?.address?.en
                  : selectedSession.facility?.address?.en || selectedSession.facility?.address?.ar}
              </Text>
            )}
          </View>
        </View>

        {/* Compensation Badge */}
        {selectedSession.isCompensation && (
          <View
            style={[
              {
                backgroundColor: "#fef3c7",
                borderRadius: isSmallScreen ? 12 : 16,
                padding: isSmallScreen ? 12 : 14,
                marginBottom: isSmallScreen ? 16 : 20,
                alignItems: "center",
                gap: 8,
              },
              dirRow,
            ]}
          >
            <Ionicons name="refresh-circle" size={20} color="#d97706" />
            <Text style={{ fontSize: fontSize.sm, color: "#92400e", fontWeight: "600" }}>
              {isRTL ? "هذه جلسة تعويضية" : "This is a compensation session"}
            </Text>
          </View>
        )}

        {/* Trainees Card */}
        <View
          style={{
            backgroundColor: "#f3f4f6",
            borderRadius: isSmallScreen ? 16 : 20,
            padding: isSmallScreen ? 16 : 20,
            marginBottom: isSmallScreen ? 20 : 24,
          }}
        >
          <View
            style={[
              { alignItems: "center", gap: 8, marginBottom: 12 },
              dirRow,
            ]}
          >
            <Ionicons
              name={isGroupSession ? "people" : "person-circle"}
              size={20}
              color="#2563eb"
            />
            <Text
              style={{
                fontSize: fontSize.base,
                fontWeight: "700",
                color: "#111827",
              }}
            >
              {isGroupSession
                ? `${isRTL ? "المتدربون" : "Trainees"} (${sessionClients.length})`
                : isRTL
                  ? "المتدرب"
                  : "Trainee"}
            </Text>
          </View>

          {sessionClients.length > 0 ? (
            sessionClients.map((client, index) => (
              <View
                key={client.id || index}
                style={[
                  {
                    alignItems: "center",
                    gap: 10,
                    paddingVertical: isGroupSession ? 10 : 0,
                    borderTopWidth: index > 0 ? 1 : 0,
                    borderTopColor: "#e5e7eb",
                  },
                  dirRow,
                ]}
              >
                <View
                  style={{
                    width: isSmallScreen ? 36 : 40,
                    height: isSmallScreen ? 36 : 40,
                    borderRadius: isSmallScreen ? 18 : 20,
                    backgroundColor: "#dbeafe",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: fontSize.sm,
                      fontWeight: "700",
                      color: "#2563eb",
                    }}
                  >
                    {(client.firstName || "?").charAt(0)}
                  </Text>
                </View>

                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={[
                      {
                        fontSize: fontSize.sm,
                        fontWeight: "600",
                        color: "#111827",
                      },
                      alignText,
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                  >
                    {client.firstName} {client.lastName}
                  </Text>

                  <View
                    style={[
                      {
                        alignItems: "center",
                        gap: 8,
                        marginTop: 3,
                        flexWrap: "wrap",
                      },
                      dirRow,
                    ]}
                  >
                    {client.gender ? (
                      <View
                        style={[{ alignItems: "center", gap: 3 }, dirRow]}
                      >
                        <Ionicons
                          name={client.gender === "male" ? "male" : "female"}
                          size={12}
                          color="#6b7280"
                        />
                        <Text
                          style={{ fontSize: fontSize.xs, color: "#6b7280" }}
                        >
                          {client.gender === "male"
                            ? isRTL
                              ? "ذكر"
                              : "Male"
                            : isRTL
                              ? "أنثى"
                              : "Female"}
                        </Text>
                      </View>
                    ) : null}
                    {client.birthDate ? (
                      <View
                        style={[{ alignItems: "center", gap: 3 }, dirRow]}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={12}
                          color="#6b7280"
                        />
                        <Text
                          style={{ fontSize: fontSize.xs, color: "#6b7280" }}
                        >
                          {Math.floor(
                            (Date.now() -
                              new Date(client.birthDate).getTime()) /
                              (1000 * 60 * 60 * 24 * 365.25),
                          )}{" "}
                          {isRTL ? "سنة" : "yrs"}
                        </Text>
                      </View>
                    ) : null}
                    {client.skillLevel ? (
                      <View
                        style={[{ alignItems: "center", gap: 3 }, dirRow]}
                      >
                        <Ionicons name="ribbon" size={12} color="#6b7280" />
                        <Text
                          style={{ fontSize: fontSize.xs, color: "#6b7280" }}
                        >
                          {client.skillLevel}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {client.medicalNotes && (
                    <View
                      style={[
                        { alignItems: "center", gap: 4, marginTop: 5 },
                        dirRow,
                      ]}
                    >
                      <Ionicons name="medical" size={11} color="#d97706" />
                      <Text
                        style={{
                          flexShrink: 1,
                          fontSize: fontSize.xs,
                          color: "#92400e",
                        }}
                      >
                        {client.medicalNotes}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          ) : (
            <Text
              style={[{ fontSize: fontSize.sm, color: "#6b7280" }, alignText]}
            >
              {isRTL ? "لا توجد بيانات للمتدرب" : "No trainee data available"}
            </Text>
          )}
        </View>

        {/* Action Section */}
        {!hasRating && isCompleted && (
          <TouchableOpacity
            style={[
              {
                backgroundColor: "#2563eb",
                borderRadius: 24,
                paddingVertical: isSmallScreen ? 16 : 18,
                alignItems: "center",
                gap: 10,
                shadowColor: "#2563eb",
                shadowOpacity: 0.35,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 8 },
                elevation: 6,
              },
              dirRow,
              { justifyContent: "center" },
            ]}
            onPress={handleRateSession}
            activeOpacity={0.85}
          >
            <Ionicons name="star" size={22} color="#fff" />
            <Text
              style={{
                color: "#fff",
                fontSize: fontSize.lg,
                fontWeight: "700",
              }}
            >
              {isRTL ? "تقييم الجلسة" : "Rate Session"}
            </Text>
          </TouchableOpacity>
        )}

        {!hasRating && isCompleted && (
          <Text
            style={{
              textAlign: "center",
              color: "#9ca3af",
              fontSize: fontSize.sm,
              marginTop: 12,
            }}
          >
            {isRTL
              ? "تقييمك يساعدنا في تحسين تجربة طفلك التعليمية"
              : "Your rating helps us improve your child's learning experience"}
          </Text>
        )}

        {!isCompleted && !isCancelled && !isRescheduled && (
          <View
            style={{
              backgroundColor: "#f3f4f6",
              borderRadius: isSmallScreen ? 16 : 20,
              padding: isSmallScreen ? 20 : 24,
              alignItems: "center",
            }}
          >
            <Ionicons
              name="information-circle"
              size={iconSize.lg}
              color="#6b7280"
            />
            <Text
              style={{
                fontSize: fontSize.sm,
                color: "#6b7280",
                marginTop: 8,
                textAlign: "center",
              }}
            >
              {isRTL
                ? "يمكنك تقييم الجلسات التي حضرها طفلك فقط"
                : "You can only rate sessions your child attended"}
            </Text>
          </View>
        )}

        {isRescheduled && (
          <View
            style={{
              backgroundColor: "#fef3c7",
              borderRadius: isSmallScreen ? 16 : 20,
              padding: isSmallScreen ? 12 : 12,
              alignItems: "center",
            }}
          >
            {/* <Ionicons
              name="refresh"
              size={iconSize.lg}
              color="#d97706"
            /> */}
            <Text
              style={{
                fontSize: fontSize.sm,
                color: "#92400e",
                // marginTop: 8,
                textAlign: "center",
              }}
            >
              {isRTL
                ? "تمت إعادة جدولة هذه الجلسة - يرجى التحقق من الموعد الجديد"
                : "This session has been rescheduled - please check the new time"}
            </Text>
          </View>
        )}

        {/* {isCancelled && (
          <View
            style={{
              backgroundColor: "#fef2f2",
              borderRadius: isSmallScreen ? 16 : 20,
              padding: isSmallScreen ? 20 : 24,
              alignItems: "center",
            }}
          >
            <Ionicons name="close-circle" size={iconSize.lg} color="#dc2626" />
            <Text
              style={{
                fontSize: fontSize.sm,
                color: "#dc2626",
                marginTop: 8,
                textAlign: "center",
              }}
            >
              {isRTL
                ? "تم إلغاء هذه الجلسة"
                : "This session has been cancelled"}
            </Text>
          </View>
        )} */}
      </>
    );
  };

  // ================== Rating Modal ==================
  const renderRatingModal = () => (
    <Modal
      visible={showRatingModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowRatingModal(false)}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
          justifyContent: "center",
          alignItems: "center",
          padding: padding.horizontal,
        }}
      >
        <View
          style={{
            backgroundColor: "#fff",
            borderRadius: cardBorderRadius,
            padding: isSmallScreen ? 20 : 24,
            width: "100%",
            maxWidth: 400,
          }}
        >
          {/* Header */}
          <View
            style={[
              {
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: isSmallScreen ? 20 : 24,
              },
              dirRow,
            ]}
          >
            <Text
              style={{
                fontSize: fontSize.xl,
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              {ratingModalMode === "edit"
                ? isRTL
                  ? "تعديل التقييم"
                  : "Edit Rating"
                : isRTL
                  ? "تقييم الجلسة"
                  : "Rate Session"}
            </Text>
            <TouchableOpacity
              onPress={() => setShowRatingModal(false)}
              style={{ padding: 4 }}
            >
              <Ionicons name="close" size={iconSize.lg} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Stars */}
          <View
            style={{
              alignItems: "center",
              marginBottom: isSmallScreen ? 20 : 24,
            }}
          >
            <Text
              style={{
                fontSize: fontSize.base,
                color: "#6b7280",
                marginBottom: 12,
              }}
            >
              {isRTL ? "اختر تقييمك" : "Select your rating"}
            </Text>
            {renderStars(selectedRating, true)}
            {selectedRating > 0 && (
              <Text
                style={{
                  fontSize: fontSize.lg,
                  fontWeight: "bold",
                  color: "#F59E0B",
                  marginTop: 8,
                }}
              >
                {selectedRating} / 5
              </Text>
            )}
          </View>

          {/* Comment (Optional) */}
          <View style={{ marginBottom: isSmallScreen ? 16 : 20 }}>
            <Text
              style={[
                {
                  fontSize: fontSize.sm,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                },
                alignText,
              ]}
            >
              {isRTL ? "تعليق (اختياري)" : "Comment (optional)"}
            </Text>
            <TextInput
              style={[
                {
                  borderWidth: 1,
                  borderColor: "#d1d5db",
                  borderRadius: isSmallScreen ? 10 : 12,
                  padding: isSmallScreen ? 12 : 14,
                  fontSize: fontSize.base,
                  minHeight: isSmallScreen ? 80 : 100,
                  color: "#111827",
                },
                alignText,
              ]}
              placeholder={
                isRTL ? "أضف تعليقك هنا..." : "Add your comment here..."
              }
              placeholderTextColor="#9CA3AF"
              multiline
              value={ratingComment}
              onChangeText={setRatingComment}
            />
          </View>

          {/* Error Message */}
          {error && (
            <View
              style={{
                backgroundColor: "#fef2f2",
                borderRadius: 8,
                padding: 12,
                marginBottom: isSmallScreen ? 16 : 20,
              }}
            >
              <Text
                style={{
                  color: "#b91c1c",
                  fontSize: fontSize.sm,
                  textAlign: "center",
                }}
              >
                {error}
              </Text>
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={{
              backgroundColor: selectedRating > 0 ? "#2563EB" : "#9CA3AF",
              borderRadius: isSmallScreen ? 10 : 12,
              paddingVertical: isSmallScreen ? 14 : 16,
              alignItems: "center",
            }}
            disabled={selectedRating === 0 || isSubmittingRating}
            onPress={handleSubmitRating}
            activeOpacity={0.8}
          >
            {isSubmittingRating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text
                style={{
                  color: "#fff",
                  fontSize: fontSize.base,
                  fontWeight: "bold",
                }}
              >
                {ratingModalMode === "edit"
                  ? isRTL
                    ? "حفظ التعديل"
                    : "Save Changes"
                  : isRTL
                    ? "إرسال التقييم"
                    : "Submit Rating"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: "#fff" }}>
      <KeyboardAwareScrollView
        style={{ flex: 1, paddingHorizontal: padding.horizontal }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: isSmallScreen ? 28 : 36,
        }}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isLoading || isLoadingDetails || isLoadingSession}
            onRefresh={handleRefresh}
          />
        }
      >
        {/* Error Banner */}
        {error && viewMode !== "session-details" && (
          <View
            style={{
              backgroundColor: "#fef2f2",
              borderWidth: 1,
              borderColor: "#fecaca",
              borderRadius: isSmallScreen ? 10 : 12,
              padding: padding.card,
              marginBottom: isSmallScreen ? 12 : 16,
              marginTop: isSmallScreen ? 12 : 16,
            }}
          >
            <Text style={{ color: "#b91c1c", fontSize: fontSize.base }}>
              {error}
            </Text>
          </View>
        )}

        <View style={{ paddingVertical: isSmallScreen ? 12 : 16 }}>
          {/* Header */}
          <View
            style={[
              { alignItems: "center", marginBottom: isSmallScreen ? 20 : 24 },
              dirRow,
            ]}
          >
            <TouchableOpacity
              onPress={handleBack}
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
              style={[
                {
                  flex: 1,
                  fontSize: fontSize["2xl"],
                  fontWeight: "bold",
                  color: "#111827",
                },
                alignText,
                marginStart,
              ]}
              numberOfLines={1}
            >
              {getTitle()}
            </Text>
          </View>

          {/* Content based on view mode */}
          {viewMode === "programs" && renderProgramsList()}
          {viewMode === "program-details" && renderProgramDetails()}
          {viewMode === "session-details" && renderSessionDetails()}
        </View>
      </KeyboardAwareScrollView>

      {/* Rating Modal */}
      {renderRatingModal()}

      {/* Rating Details Modal */}
      <Modal
        visible={showRatingDetailsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRatingDetailsModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              backgroundColor: "#fff",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: isSmallScreen ? 20 : 24,
            }}
          >
            {/* Header */}
            <View
              style={[
                {
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 20,
                },
                dirRow,
              ]}
            >
              <Text
                style={{
                  fontSize: fontSize.lg,
                  fontWeight: "bold",
                  color: "#111827",
                }}
              >
                {isRTL ? "تفاصيل التقييم" : "Rating Details"}
              </Text>
              <TouchableOpacity
                onPress={() => setShowRatingDetailsModal(false)}
                style={{ padding: 4 }}
              >
                <Ionicons name="close" size={iconSize.lg} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {loadingRatingDetails ? (
              <View style={{ paddingVertical: 40, alignItems: "center" }}>
                <ActivityIndicator size="large" color="#2563EB" />
              </View>
            ) : !selectedRatingDetails ? (
              <View style={{ paddingVertical: 40, alignItems: "center" }}>
                <Ionicons
                  name="star-outline"
                  size={iconSize.xl}
                  color="#D1D5DB"
                />
                <Text
                  style={{
                    color: "#6b7280",
                    marginTop: 12,
                    fontSize: fontSize.sm,
                  }}
                >
                  {isRTL ? "لا توجد بيانات" : "No details available"}
                </Text>
              </View>
            ) : (
              <View>
                {/* Stars */}
                <View style={{ alignItems: "center", marginBottom: 20 }}>
                  {renderStars(
                    selectedRatingDetails.rating,
                    false,
                    isSmallScreen ? 32 : 40,
                  )}
                  <Text
                    style={{
                      fontSize: fontSize["2xl"],
                      fontWeight: "bold",
                      color: "#F59E0B",
                      marginTop: 8,
                    }}
                  >
                    {selectedRatingDetails.rating} / 5
                  </Text>
                </View>

                {/* Status Badge */}
                <View style={{ alignItems: "center", marginBottom: 16 }}>
                  <View
                    style={{
                      backgroundColor:
                        selectedRatingDetails.status === "published"
                          ? "#dcfce7"
                          : selectedRatingDetails.status === "hidden"
                            ? "#fef2f2"
                            : "#fef3c7",
                      paddingHorizontal: 16,
                      paddingVertical: 6,
                      borderRadius: 16,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: fontSize.sm,
                        fontWeight: "600",
                        color:
                          selectedRatingDetails.status === "published"
                            ? "#166534"
                            : selectedRatingDetails.status === "hidden"
                              ? "#b91c1c"
                              : "#92400e",
                      }}
                    >
                      {selectedRatingDetails.status === "published"
                        ? isRTL
                          ? "منشور"
                          : "Published"
                        : selectedRatingDetails.status === "hidden"
                          ? isRTL
                            ? "مخفي"
                            : "Hidden"
                          : isRTL
                            ? "قيد المراجعة"
                            : "Pending Review"}
                    </Text>
                  </View>
                </View>

                {/* Comment */}
                {selectedRatingDetails.comment ? (
                  <View
                    style={{
                      backgroundColor: "#f9fafb",
                      borderRadius: isSmallScreen ? 10 : 12,
                      padding: isSmallScreen ? 14 : 16,
                      marginBottom: 16,
                    }}
                  >
                    <Text
                      style={[
                        {
                          fontSize: fontSize.xs,
                          color: "#6b7280",
                          textTransform: "uppercase",
                          marginBottom: 6,
                        },
                        alignText,
                      ]}
                    >
                      {isRTL ? "التعليق" : "Comment"}
                    </Text>
                    <Text
                      style={[
                        {
                          fontSize: fontSize.base,
                          color: "#374151",
                          lineHeight: isSmallScreen ? 22 : 24,
                        },
                        alignText,
                      ]}
                    >
                      {selectedRatingDetails.comment}
                    </Text>
                  </View>
                ) : (
                  <View style={{ alignItems: "center", marginBottom: 16 }}>
                    <Text style={{ fontSize: fontSize.sm, color: "#9CA3AF" }}>
                      {isRTL ? "لا يوجد تعليق" : "No comment provided"}
                    </Text>
                  </View>
                )}

                {/* Close Button */}
                <TouchableOpacity
                  onPress={() => setShowRatingDetailsModal(false)}
                  style={{
                    backgroundColor: "#f3f4f6",
                    borderRadius: isSmallScreen ? 10 : 12,
                    paddingVertical: isSmallScreen ? 12 : 14,
                    alignItems: "center",
                    marginTop: 4,
                  }}
                >
                  <Text
                    style={{
                      color: "#374151",
                      fontWeight: "600",
                      fontSize: fontSize.base,
                    }}
                  >
                    {isRTL ? "إغلاق" : "Close"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* All Ratings Modal */}
      <Modal
        visible={showAllRatingsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAllRatingsModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              backgroundColor: "#fff",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: isSmallScreen ? 20 : 24,
              maxHeight: "75%",
            }}
          >
            {/* Header */}
            <View
              style={[
                {
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 20,
                },
                dirRow,
              ]}
            >
              <Text
                style={{
                  fontSize: fontSize.lg,
                  fontWeight: "bold",
                  color: "#111827",
                }}
              >
                {isRTL ? "كل التقييمات" : "All Ratings"}
              </Text>
              <TouchableOpacity
                onPress={() => setShowAllRatingsModal(false)}
                style={{ padding: 4 }}
              >
                <Ionicons name="close" size={iconSize.lg} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {loadingSessionRatings ? (
              <View style={{ paddingVertical: 40, alignItems: "center" }}>
                <ActivityIndicator size="large" color="#2563EB" />
              </View>
            ) : sessionRatings.length === 0 ? (
              <View style={{ paddingVertical: 40, alignItems: "center" }}>
                <Ionicons
                  name="star-outline"
                  size={iconSize.xl}
                  color="#D1D5DB"
                />
                <Text
                  style={{
                    color: "#6b7280",
                    marginTop: 12,
                    fontSize: fontSize.sm,
                  }}
                >
                  {isRTL ? "لا توجد تقييمات" : "No ratings yet"}
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {sessionRatings.map((r, i) => (
                  <TouchableOpacity
                    key={r.id || i}
                    onPress={() => r.id && handleViewRatingDetails(r.id)}
                    style={[
                      {
                        paddingVertical: 14,
                        borderBottomWidth:
                          i < sessionRatings.length - 1 ? 1 : 0,
                        borderBottomColor: "#f3f4f6",
                      },
                      dirRow,
                      { justifyContent: "space-between", alignItems: "center" },
                    ]}
                    activeOpacity={0.7}
                  >
                    <View style={{ flex: 1 }}>
                      <View
                        style={[
                          { alignItems: "center", marginBottom: 6, gap: 8 },
                          dirRow,
                        ]}
                      >
                        {renderStars(r.rating, false, isSmallScreen ? 16 : 18)}
                        <View
                          style={{
                            backgroundColor:
                              r.status === "published"
                                ? "#dcfce7"
                                : r.status === "hidden"
                                  ? "#fef2f2"
                                  : "#fef3c7",
                            paddingHorizontal: 8,
                            paddingVertical: 2,
                            borderRadius: 10,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: fontSize.xs,
                              fontWeight: "600",
                              color:
                                r.status === "published"
                                  ? "#166534"
                                  : r.status === "hidden"
                                    ? "#b91c1c"
                                    : "#92400e",
                            }}
                          >
                            {r.status === "published"
                              ? isRTL
                                ? "منشور"
                                : "Published"
                              : r.status === "hidden"
                                ? isRTL
                                  ? "مخفي"
                                  : "Hidden"
                                : isRTL
                                  ? "قيد المراجعة"
                                  : "Pending"}
                          </Text>
                        </View>
                      </View>
                      {r.comment && (
                        <Text
                          style={[
                            { fontSize: fontSize.sm, color: "#4b5563" },
                            alignText,
                          ]}
                          numberOfLines={1}
                        >
                          {r.comment}
                        </Text>
                      )}
                    </View>
                    <Ionicons
                      name={isRTL ? "chevron-back" : "chevron-forward"}
                      size={iconSize.sm}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
