/**
 * Ratings Screen
 * Rate trainers and view past ratings
 */

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "../../src/hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import {
  deleteRating,
  fetchRatings,
  selectRatings,
  selectRatingsError,
  selectRatingsLoading,
} from "../../src/store/slices/ratingsSlice";

export default function RatingsScreen() {
  const { t, i18n } = useTranslation();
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

  const ratings = useAppSelector(selectRatings);
  const isLoading = useAppSelector(selectRatingsLoading);
  const error = useAppSelector(selectRatingsError);

  useEffect(() => {
    dispatch(fetchRatings());
  }, [dispatch]);

  const handleDelete = (ratingId: string) => {
    Alert.alert(t("common.delete"), t("parent.ratings.deleteConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: () => dispatch(deleteRating(ratingId)),
      },
    ]);
  };

  const renderStars = (rating: number) => {
    return (
      <View style={[{ gap: 2 }, dirRow]}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= rating ? "star" : "star-outline"}
            size={isSmallScreen ? 16 : 20}
            color="#F59E0B"
          />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f9fafb" }}>
      <ScrollView
        style={{ flex: 1, paddingHorizontal: padding.horizontal }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => dispatch(fetchRatings())}
          />
        }
      >
        {error && (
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
          <View
            style={[
              { alignItems: "center", marginBottom: isSmallScreen ? 20 : 24 },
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
              style={[
                {
                  flex: 1,
                  fontSize: fontSize["2xl"],
                  fontWeight: "bold",
                  color: "#111827",
                },
                alignText,
                isRTL ? { marginRight: 12 } : { marginLeft: 12 },
              ]}
            >
              {t("parent.ratings.title")}
            </Text>
          </View>

          {isLoading && ratings.length === 0 ? (
            <View
              style={{
                paddingVertical: isSmallScreen ? 60 : 80,
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="large" color="#2563EB" />
            </View>
          ) : ratings.length === 0 ? (
            <View
              style={{
                paddingVertical: isSmallScreen ? 60 : 80,
                alignItems: "center",
              }}
            >
              <Ionicons
                name="star-outline"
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
                {t("parent.ratings.noRatings")}
              </Text>
            </View>
          ) : (
            ratings.map((rating) => (
              <View
                key={rating.id}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: cardBorderRadius,
                  padding: isSmallScreen ? 16 : 20,
                  marginBottom: isSmallScreen ? 12 : 16,
                  shadowColor: "#000",
                  shadowOpacity: 0.05,
                  shadowRadius: 4,
                  shadowOffset: { width: 0, height: 2 },
                  elevation: 1,
                }}
              >
                {/* Header */}
                <View
                  style={[
                    {
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      marginBottom: isSmallScreen ? 10 : 12,
                    },
                    dirRow,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        {
                          fontSize: fontSize.lg,
                          fontWeight: "bold",
                          color: "#111827",
                          marginBottom: 4,
                        },
                        alignText,
                      ]}
                    >
                      {rating.trainerName}
                    </Text>
                    <Text
                      style={[
                        { fontSize: fontSize.sm, color: "#4b5563" },
                        alignText,
                      ]}
                    >
                      {rating.childName}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDelete(rating.id)}>
                    <Ionicons
                      name="trash-outline"
                      size={iconSize.md}
                      color="#EF4444"
                    />
                  </TouchableOpacity>
                </View>

                {/* Overall Rating */}
                <View
                  style={[
                    {
                      alignItems: "center",
                      marginBottom: isSmallScreen ? 12 : 16,
                    },
                    dirRow,
                  ]}
                >
                  {renderStars(rating.overallRating)}
                  <Text
                    style={[
                      { fontSize: fontSize.sm, color: "#4b5563" },
                      isRTL ? { marginRight: 8 } : { marginLeft: 8 },
                    ]}
                  >
                    {rating.overallRating.toFixed(1)} / 5.0
                  </Text>
                </View>

                {/* Review */}
                {rating.reviewTitle && (
                  <Text
                    style={[
                      {
                        fontSize: fontSize.base,
                        fontWeight: "600",
                        color: "#111827",
                        marginBottom: 8,
                      },
                      alignText,
                    ]}
                  >
                    {rating.reviewTitle}
                  </Text>
                )}
                {rating.reviewText && (
                  <Text
                    style={[
                      {
                        fontSize: fontSize.sm,
                        color: "#374151",
                        marginBottom: isSmallScreen ? 12 : 16,
                      },
                      alignText,
                    ]}
                  >
                    {rating.reviewText}
                  </Text>
                )}

                {/* Detailed Ratings */}
                <View
                  style={{
                    backgroundColor: "#f9fafb",
                    borderRadius: 8,
                    padding: isSmallScreen ? 10 : 12,
                    marginBottom: isSmallScreen ? 10 : 12,
                  }}
                >
                  <View style={{ gap: 8 }}>
                    <View style={[{ justifyContent: "space-between" }, dirRow]}>
                      <Text style={{ fontSize: fontSize.xs, color: "#4b5563" }}>
                        {t("parent.ratings.criteria.punctuality")}
                      </Text>
                      {renderStars(rating.punctuality)}
                    </View>
                    <View style={[{ justifyContent: "space-between" }, dirRow]}>
                      <Text style={{ fontSize: fontSize.xs, color: "#4b5563" }}>
                        {t("parent.ratings.criteria.professionalism")}
                      </Text>
                      {renderStars(rating.professionalism)}
                    </View>
                    <View style={[{ justifyContent: "space-between" }, dirRow]}>
                      <Text style={{ fontSize: fontSize.xs, color: "#4b5563" }}>
                        {t("parent.ratings.criteria.communication")}
                      </Text>
                      {renderStars(rating.communicationSkills)}
                    </View>
                    <View style={[{ justifyContent: "space-between" }, dirRow]}>
                      <Text style={{ fontSize: fontSize.xs, color: "#4b5563" }}>
                        {t("parent.ratings.criteria.childEngagement")}
                      </Text>
                      {renderStars(rating.childEngagement)}
                    </View>
                  </View>
                </View>

                {/* Date */}
                <Text
                  style={[
                    { fontSize: fontSize.xs, color: "#6b7280" },
                    alignText,
                  ]}
                >
                  {new Date(rating.createdAt).toLocaleDateString()}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Create Rating FAB */}
      <TouchableOpacity
        style={{
          position: "absolute",
          bottom: isSmallScreen ? 20 : 24,
          [isRTL ? "left" : "right"]: isSmallScreen ? 20 : 24,
          backgroundColor: "#2563EB",
          borderRadius: isSmallScreen ? 28 : 32,
          width: isSmallScreen ? 52 : 64,
          height: isSmallScreen ? 52 : 64,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#000",
          shadowOpacity: 0.2,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 4,
        }}
        onPress={() => router.push("/(parent)/add-rating")}
      >
        <Ionicons name="add" size={isSmallScreen ? 26 : 32} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
