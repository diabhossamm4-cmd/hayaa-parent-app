/**
 * Add Child Screen - Matching Figma Design
 */

import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "../../src/hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import { createChild, selectParentLoading } from "../../src/store/slices/parentSlice";

type ScreenState = "form" | "success";

function InputField({
  placeholder,
  value,
  onChangeText,
  keyboardType = "default",
  rightIcon,
  onPress,
  editable = true,
  isSmallScreen,
  cardBorderRadius,
  fontSize,
  dirRow,
  alignText,
}: {
  placeholder: string;
  value: string;
  onChangeText?: (text: string) => void;
  keyboardType?: "default" | "email-address" | "phone-pad";
  rightIcon?: React.ReactNode;
  onPress?: () => void;
  editable?: boolean;
  isSmallScreen: boolean;
  cardBorderRadius: number;
  fontSize: any;
  dirRow: any;
  alignText: any;
}) {
  const containerStyle = {
    backgroundColor: "#fff",
    borderRadius: cardBorderRadius,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: isSmallScreen ? 14 : 16,
    paddingVertical: isSmallScreen ? 14 : 16,
    marginBottom: isSmallScreen ? 12 : 14,
  };
  const inner = (
    <View style={[{ alignItems: "center", justifyContent: "space-between" }, dirRow]}>
      {onPress ? (
        <Text style={[{ fontSize: fontSize.base, color: value ? "#111827" : "#9ca3af", flex: 1 }, alignText]}>
          {value || placeholder}
        </Text>
      ) : (
        <TextInput
          style={[{ fontSize: fontSize.base, color: "#111827", flex: 1, padding: 0 }, alignText]}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          editable={editable}
        />
      )}
      {rightIcon}
    </View>
  );
  if (onPress) {
    return <TouchableOpacity onPress={onPress} style={containerStyle}>{inner}</TouchableOpacity>;
  }
  return <View style={containerStyle}>{inner}</View>;
}

export default function AddChildScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { isSmallScreen, padding, fontSize, iconSize, cardBorderRadius } = useResponsive();
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectParentLoading);

  // Track mounted state
  const isMountedRef = useRef(true);

  // RTL Support
  const isRTL = i18n.language?.startsWith("ar");
  const dirRow = { flexDirection: isRTL ? "row-reverse" as const : "row" as const };
  const alignText = { textAlign: isRTL ? "right" as const : "left" as const };

  // Screen state
  const [screenState, setScreenState] = useState<ScreenState>("form");

  // Form fields
  const [firstNameEn, setFirstNameEn] = useState("");
  const [lastNameEn, setLastNameEn] = useState("");
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState("");
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [medicalNotesEn, setMedicalNotesEn] = useState("");
  const [skillLevel, setSkillLevel] = useState("");

  // Animation for success checkmark
  const scaleValue = React.useRef(new Animated.Value(0)).current;
  const scaleAnimationRef = React.useRef<Animated.CompositeAnimation | null>(null);

  // Reset form when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      setScreenState("form");
      setFirstNameEn("");
      setLastNameEn("");
      setBirthDate(null);
      setGender("");
      setMedicalNotesEn("");
      setSkillLevel("");
    }, [])
  );

  // Cleanup on unmount
  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      scaleAnimationRef.current?.stop();
    };
  }, []);

  React.useEffect(() => {
    if (screenState === "success") {
      scaleValue.setValue(0);
      scaleAnimationRef.current = Animated.spring(scaleValue, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      });
      scaleAnimationRef.current.start();
    }
  }, [screenState, scaleValue]);

  const formatDateDisplay = (date: Date | null): string => {
    if (!date) return "";
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setBirthDate(selectedDate);
    }
  };

  const handleSave = async () => {
    if (!firstNameEn || !lastNameEn || !birthDate || !gender) {
      Alert.alert(
        t("common.error"),
        t("addChild.fillRequired")
      );
      return;
    }

    try {
      await dispatch(createChild({
        firstNameEn,
        lastNameEn,
        firstNameAr: firstNameEn,
        lastNameAr: lastNameEn,
        gender: gender.toLowerCase() === "male" ? "male" : "female",
        birthDate: birthDate.toISOString().split("T")[0],
        medicalNotesEn: medicalNotesEn || "",
        medicalNotesAr: medicalNotesEn || "",
        skillLevel: skillLevel || "",
      })).unwrap();
      if (isMountedRef.current) {
        setScreenState("success");
      }
    } catch (e: any) {
      if (isMountedRef.current) {
        Alert.alert(t("common.error"), e?.message || t("addChild.saveFailed"));
      }
    }
  };

  const fieldProps = { isSmallScreen, cardBorderRadius, fontSize, dirRow, alignText };

  // Success Screen
  if (screenState === "success") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: padding.horizontal }}>
          {/* Green Checkmark Circle */}
          <Animated.View
            style={{
              width: isSmallScreen ? 120 : 150,
              height: isSmallScreen ? 120 : 150,
              borderRadius: isSmallScreen ? 60 : 75,
              backgroundColor: "#22c55e",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: isSmallScreen ? 24 : 32,
              transform: [{ scale: scaleValue }],
            }}
          >
            <Ionicons name="checkmark" size={isSmallScreen ? 60 : 80} color="#fff" />
          </Animated.View>

          {/* Success Text */}
          <Text style={{ 
            fontSize: fontSize["xl"], 
            fontWeight: "bold", 
            color: "#111827", 
            textAlign: "center",
            marginBottom: isSmallScreen ? 32 : 40,
          }}>
            {t("addChild.successMessage")}
          </Text>

          {/* View Profile Button */}
          <TouchableOpacity
            style={{
              backgroundColor: "#e0e7ff",
              borderRadius: cardBorderRadius,
              paddingVertical: isSmallScreen ? 14 : 16,
              paddingHorizontal: isSmallScreen ? 40 : 48,
              marginBottom: isSmallScreen ? 12 : 16,
              width: "100%",
              alignItems: "center",
            }}
            onPress={() => router.push("/(parent)/profile")}
          >
            <Text style={{ color: "#2563EB", fontWeight: "600", fontSize: fontSize.base }}>
              {t("addChild.viewProfile")}
            </Text>
          </TouchableOpacity>

          {/* Back to Home Button */}
          <TouchableOpacity
            style={{
              backgroundColor: "#2563EB",
              borderRadius: cardBorderRadius,
              paddingVertical: isSmallScreen ? 14 : 16,
              width: "100%",
              alignItems: "center",
            }}
            onPress={() => router.push("/(parent)/home")}
          >
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: fontSize.base }}>
              {t("addChild.backToHome")}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Form Screen
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: padding.horizontal,
          paddingBottom: isSmallScreen ? 28 : 36,
        }}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
      >
          {/* Section Title - Child's basic data */}
          <Text style={[{ 
            fontSize: fontSize.base, 
            fontWeight: "600", 
            color: "#111827", 
            marginTop: isSmallScreen ? 16 : 20,
            marginBottom: isSmallScreen ? 16 : 20,
          }, alignText]}>
            {t("addChild.basicData")}
          </Text>

          {/* First Name (EN) */}
          <InputField
            {...fieldProps}
            placeholder={t("addChild.firstNameEn")}
            value={firstNameEn}
            onChangeText={setFirstNameEn}
          />

          {/* Last Name (EN) */}
          <InputField
            {...fieldProps}
            placeholder={t("addChild.lastNameEn")}
            value={lastNameEn}
            onChangeText={setLastNameEn}
          />


          {/* Birth Date */}
          <InputField
            {...fieldProps}
            placeholder="mm/dd/yyyy"
            value={formatDateDisplay(birthDate)}
            onPress={() => setShowDatePicker(true)}
            rightIcon={<Ionicons name="calendar" size={iconSize.md} color="#6b7280" />}
          />

          {showDatePicker && (
            <DateTimePicker
              value={birthDate || new Date(2015, 0, 1)}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onDateChange}
              maximumDate={new Date()}
              minimumDate={new Date(2000, 0, 1)}
            />
          )}

          {Platform.OS === "ios" && showDatePicker && (
            <TouchableOpacity
              onPress={() => setShowDatePicker(false)}
              style={{ 
                backgroundColor: "#2563EB", 
                borderRadius: cardBorderRadius, 
                paddingVertical: isSmallScreen ? 10 : 12, 
                marginBottom: isSmallScreen ? 12 : 14, 
                alignItems: "center" 
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600", fontSize: fontSize.base }}>
                {t("common.done")}
              </Text>
            </TouchableOpacity>
          )}

          {/* Gender Dropdown */}
          <InputField
            {...fieldProps}
            placeholder={t("addChild.gender")}
            value={gender}
            onPress={() => setShowGenderDropdown(!showGenderDropdown)}
            rightIcon={<Ionicons name="chevron-down" size={iconSize.md} color="#6b7280" />}
          />

          {showGenderDropdown && (
            <View style={{
              backgroundColor: "#fff",
              borderRadius: cardBorderRadius,
              borderWidth: 1,
              borderColor: "#e5e7eb",
              marginTop: -8,
              marginBottom: isSmallScreen ? 12 : 14,
              overflow: "hidden",
            }}>
              <TouchableOpacity
                style={{ paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#e5e7eb" }}
                onPress={() => { setGender("Male"); setShowGenderDropdown(false); }}
              >
                <Text style={{ fontSize: fontSize.base, color: "#111827" }}>Male</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ paddingHorizontal: 16, paddingVertical: 12 }}
                onPress={() => { setGender("Female"); setShowGenderDropdown(false); }}
              >
                <Text style={{ fontSize: fontSize.base, color: "#111827" }}>Female</Text>
              </TouchableOpacity>
            </View>
          )}


          {/* Section Title - Additional information */}
          <Text style={[{ 
            fontSize: fontSize.base, 
            fontWeight: "600", 
            color: "#111827", 
            marginTop: isSmallScreen ? 8 : 12,
            marginBottom: isSmallScreen ? 16 : 20,
          }, alignText]}>
            {t("addChild.additionalInfo")}
          </Text>

          {/* Medical Notes (EN) */}
          <InputField
            {...fieldProps}
            placeholder={t("addChild.medicalNotesEn")}
            value={medicalNotesEn}
            onChangeText={setMedicalNotesEn}
          />


          {/* Skill Level */}
          <InputField
            {...fieldProps}
            placeholder={t("addChild.skillLevel")}
            value={skillLevel}
            onChangeText={setSkillLevel}
          />

          {/* Buttons */}
          <View style={[{ gap: isSmallScreen ? 10 : 12, marginTop: isSmallScreen ? 16 : 20 }, dirRow]}>
            {/* Return Button */}
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#fff",
                borderRadius: cardBorderRadius,
                borderWidth: 1,
                borderColor: "#e5e7eb",
                paddingVertical: isSmallScreen ? 14 : 16,
                alignItems: "center",
              }}
              onPress={() => router.back()}
            >
              <Text style={{ color: "#374151", fontWeight: "600", fontSize: fontSize.base }}>
                {t("addChild.return")}
              </Text>
            </TouchableOpacity>

            {/* Save Button */}
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#2563EB",
                borderRadius: cardBorderRadius,
                paddingVertical: isSmallScreen ? 14 : 16,
                alignItems: "center",
              }}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ color: "#fff", fontWeight: "bold", fontSize: fontSize.base }}>
                  {t("addChild.save")}
                </Text>
              )}
            </TouchableOpacity>
          </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
