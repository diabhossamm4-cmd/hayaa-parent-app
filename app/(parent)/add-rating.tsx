// /**
//  * Add Rating Screen
//  * Rate trainers and sessions
//  */

// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import { useEffect, useState } from "react";
// import { useTranslation } from "react-i18next";
// import {
//   ActivityIndicator,
//   Alert,
//   ScrollView,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { parentApi } from "../../src/api/parent";
// import { useResponsive } from "../../src/hooks/useResponsive";
// import { useAppDispatch } from "../../src/store/hooks";

// export default function AddRatingScreen() {
//   const { t, i18n } = useTranslation();
//   const router = useRouter();
//   const dispatch = useAppDispatch();
//   const { isSmallScreen, padding, fontSize, iconSize, cardBorderRadius } = useResponsive();

//   // RTL Support
//   const isRTL = i18n.language?.startsWith("ar");
//   const dirRow = { flexDirection: isRTL ? "row-reverse" as const : "row" as const };
//   const alignText = { textAlign: isRTL ? "right" as const : "left" as const };

//   // Form State
//   const [loading, setLoading] = useState(false);
//   const [children, setChildren] = useState<any[]>([]);
//   const [selectedChildId, setSelectedChildId] = useState("");
//   const [trainerName, setTrainerName] = useState("");

//   // Ratings
//   const [overallRating, setOverallRating] = useState(0);
//   const [punctuality, setPunctuality] = useState(0);
//   const [professionalism, setProfessionalism] = useState(0);
//   const [communication, setCommunication] = useState(0);
//   const [childEngagement, setChildEngagement] = useState(0);

//   // Review
//   const [reviewTitle, setReviewTitle] = useState("");
//   const [reviewText, setReviewText] = useState("");

//   useEffect(() => {
//     loadChildren();
//   }, []);

//   const loadChildren = async () => {
//     try {
//       const res = await parentApi.getChildren();
//       const list = Array.isArray(res?.data)
//         ? res.data
//         : Array.isArray(res)
//           ? res
//           : (res?.data?.data ?? []);
//       setChildren(list);
//       if (list.length > 0 && !selectedChildId) {
//         setSelectedChildId(String(list[0].id));
//       }
//     } catch (e: any) {
//       console.error("Failed to load children:", e);
//     }
//   };

//   const handleSubmit = async () => {
//     // Validation
//     if (!selectedChildId) {
//       Alert.alert(t("common.error"), t("parent.ratings.selectChild"));
//       return;
//     }
//     if (!trainerName.trim()) {
//       Alert.alert(t("common.error"), t("parent.ratings.enterTrainerName"));
//       return;
//     }
//     if (overallRating === 0) {
//       Alert.alert(t("common.error"), t("parent.ratings.selectOverallRating"));
//       return;
//     }

//     setLoading(true);
//     try {
//       // Prepare data
//       const ratingData = {
//         childId: selectedChildId,
//         trainerName: trainerName.trim(),
//         overallRating,
//         punctuality: punctuality || overallRating,
//         professionalism: professionalism || overallRating,
//         communicationSkills: communication || overallRating,
//         childEngagement: childEngagement || overallRating,
//         reviewTitle: reviewTitle.trim(),
//         reviewText: reviewText.trim(),
//       };

//       // Submit rating
//     //   await dispatch(submitRating(ratingData)).unwrap();

//       Alert.alert(t("common.success"), t("parent.ratings.ratingSubmitted"), [
//         {
//           text: t("common.ok"),
//           onPress: () => router.back(),
//         },
//       ]);
//     } catch (error: any) {
//       Alert.alert(
//         t("common.error"),
//         error.message || t("parent.ratings.submitError"),
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderStars = (
//     rating: number,
//     setRating: (value: number) => void,
//     label: string,
//   ) => {
//     return (
//       <View style={{ marginBottom: isSmallScreen ? 12 : 16 }}>
//         <Text style={[{ fontSize: fontSize.sm, fontWeight: '600', color: '#374151', marginBottom: 8 }, alignText]}>
//           {label}
//         </Text>
//         <View style={[{ gap: 6 }, dirRow]}>
//           {[1, 2, 3, 4, 5].map((star) => (
//             <TouchableOpacity
//               key={star}
//               onPress={() => setRating(star)}
//               style={{ padding: isSmallScreen ? 6 : 8 }}
//             >
//               <Ionicons
//                 name={star <= rating ? "star" : "star-outline"}
//                 size={isSmallScreen ? 26 : 32}
//                 color={star <= rating ? "#F59E0B" : "#D1D5DB"}
//               />
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: '#f9fafb' }}>
//       <ScrollView
//         style={{ flex: 1, paddingHorizontal: padding.horizontal, paddingVertical: padding.vertical }}
//         keyboardShouldPersistTaps="handled"
//       >
//         <Text style={[{ fontSize: fontSize['2xl'], fontWeight: 'bold', color: '#111827', marginBottom: isSmallScreen ? 16 : 24 }, alignText]}>
//           {t("parent.ratings.addRating")}
//         </Text>

//         {/* Select Child */}
//         <View style={{ backgroundColor: '#fff', borderRadius: cardBorderRadius, padding: isSmallScreen ? 16 : 20, marginBottom: isSmallScreen ? 12 : 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
//           <Text style={[{ fontSize: fontSize.sm, fontWeight: '600', color: '#374151', marginBottom: isSmallScreen ? 10 : 12 }, alignText]}>
//             {t("parent.ratings.selectChild")} *
//           </Text>
//           {children.length === 0 ? (
//             <Text style={[{ color: '#6b7280', fontSize: fontSize.sm }, alignText]}>
//               {t("parent.ratings.noChildren")}
//             </Text>
//           ) : (
//             <View style={{ gap: 8 }}>
//               {children.map((child) => {
//                 const id = String(child?.id);
//                 const name = `${child?.first_name?.en || child?.first_name?.ar || ""} ${child?.last_name?.en || child?.last_name?.ar || ""}`;
//                 const isSelected = selectedChildId === id;
//                 return (
//                   <TouchableOpacity
//                     key={id}
//                     onPress={() => setSelectedChildId(id)}
//                     style={{ padding: isSmallScreen ? 12 : 16, borderRadius: isSmallScreen ? 10 : 12, borderWidth: 2, borderColor: isSelected ? '#2563EB' : '#e5e7eb', backgroundColor: isSelected ? '#eff6ff' : '#fff' }}
//                   >
//                     <Text style={[{ fontWeight: '600', color: isSelected ? '#2563EB' : '#111827', fontSize: fontSize.base }, alignText]}>
//                       {name}
//                     </Text>
//                   </TouchableOpacity>
//                 );
//               })}
//             </View>
//           )}
//         </View>

//         {/* Trainer Name */}
//         <View style={{ backgroundColor: '#fff', borderRadius: cardBorderRadius, padding: isSmallScreen ? 16 : 20, marginBottom: isSmallScreen ? 12 : 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
//           <Text style={[{ fontSize: fontSize.sm, fontWeight: '600', color: '#374151', marginBottom: isSmallScreen ? 10 : 12 }, alignText]}>
//             {t("parent.ratings.trainerName")} *
//           </Text>
//           <TextInput
//             style={[{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: isSmallScreen ? 10 : 12, paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 10 : 12, fontSize: fontSize.base, color: '#111827' }, alignText]}
//             placeholder={t("parent.ratings.enterTrainerName")}
//             placeholderTextColor="#9CA3AF"
//             value={trainerName}
//             onChangeText={setTrainerName}
//           />
//         </View>

//         {/* Overall Rating */}
//         <View style={{ backgroundColor: '#fff', borderRadius: cardBorderRadius, padding: isSmallScreen ? 16 : 20, marginBottom: isSmallScreen ? 12 : 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
//           {renderStars(
//             overallRating,
//             setOverallRating,
//             `${t("parent.ratings.overallRating")} *`,
//           )}
//         </View>

//         {/* Detailed Ratings */}
//         <View style={{ backgroundColor: '#fff', borderRadius: cardBorderRadius, padding: isSmallScreen ? 16 : 20, marginBottom: isSmallScreen ? 12 : 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
//           <Text style={[{ fontSize: fontSize.lg, fontWeight: 'bold', color: '#111827', marginBottom: isSmallScreen ? 12 : 16 }, alignText]}>
//             {t("parent.ratings.detailedRatings")}
//           </Text>
//           <Text style={[{ fontSize: fontSize.xs, color: '#6b7280', marginBottom: isSmallScreen ? 12 : 16 }, alignText]}>
//             {t("parent.ratings.optionalMessage")}
//           </Text>

//           {renderStars(
//             punctuality,
//             setPunctuality,
//             t("parent.ratings.criteria.punctuality"),
//           )}
//           {renderStars(
//             professionalism,
//             setProfessionalism,
//             t("parent.ratings.criteria.professionalism"),
//           )}
//           {renderStars(
//             communication,
//             setCommunication,
//             t("parent.ratings.criteria.communication"),
//           )}
//           {renderStars(
//             childEngagement,
//             setChildEngagement,
//             t("parent.ratings.criteria.childEngagement"),
//           )}
//         </View>

//         {/* Review */}
//         <View style={{ backgroundColor: '#fff', borderRadius: cardBorderRadius, padding: isSmallScreen ? 16 : 20, marginBottom: isSmallScreen ? 12 : 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
//           <Text style={[{ fontSize: fontSize.lg, fontWeight: 'bold', color: '#111827', marginBottom: isSmallScreen ? 12 : 16 }, alignText]}>
//             {t("parent.ratings.writeReview")}
//           </Text>

//           <Text style={[{ fontSize: fontSize.sm, fontWeight: '600', color: '#374151', marginBottom: 8 }, alignText]}>
//             {t("parent.ratings.reviewTitle")}
//           </Text>
//           <TextInput
//             style={[{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: isSmallScreen ? 10 : 12, paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 10 : 12, fontSize: fontSize.base, color: '#111827', marginBottom: isSmallScreen ? 12 : 16 }, alignText]}
//             placeholder={t("parent.ratings.reviewTitlePlaceholder")}
//             placeholderTextColor="#9CA3AF"
//             value={reviewTitle}
//             onChangeText={setReviewTitle}
//             maxLength={100}
//           />

//           <Text style={[{ fontSize: fontSize.sm, fontWeight: '600', color: '#374151', marginBottom: 8 }, alignText]}>
//             {t("parent.ratings.reviewText")}
//           </Text>
//           <TextInput
//             style={[{ borderWidth: 1, borderColor: '#d1d5db', borderRadius: isSmallScreen ? 10 : 12, paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 10 : 12, fontSize: fontSize.base, color: '#111827' }, alignText]}
//             placeholder={t("parent.ratings.reviewTextPlaceholder")}
//             placeholderTextColor="#9CA3AF"
//             value={reviewText}
//             onChangeText={setReviewText}
//             multiline
//             numberOfLines={5}
//             textAlignVertical="top"
//             maxLength={500}
//           />
//           <Text style={{ fontSize: fontSize.xs, color: '#6b7280', marginTop: 4, textAlign: isRTL ? 'left' : 'right' }}>
//             {reviewText.length}/500
//           </Text>
//         </View>

//         {/* Submit Button */}
//         <TouchableOpacity
//           style={{ borderRadius: isSmallScreen ? 10 : 12, paddingVertical: isSmallScreen ? 14 : 16, alignItems: 'center', marginBottom: isSmallScreen ? 20 : 24, backgroundColor: loading || !selectedChildId || !trainerName || overallRating === 0 ? '#d1d5db' : '#2563EB' }}
//           onPress={handleSubmit}
//           disabled={
//             loading || !selectedChildId || !trainerName || overallRating === 0
//           }
//         >
//           {loading ? (
//             <ActivityIndicator color="white" />
//           ) : (
//             <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: fontSize.base }}>
//               {t("parent.ratings.submitRating")}
//             </Text>
//           )}
//         </TouchableOpacity>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }
