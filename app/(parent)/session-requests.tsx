/**
 * Create Session Request Screen
 * Matches the design from the provided images exactly
 */

import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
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
import { fetchChildren, fetchDayUsePrograms, selectChildren, selectDayUsePrograms } from "../../src/store/slices/parentSlice";
import { createSessionRequest } from "../../src/store/slices/requestsSlice";

interface DateTimeSlot {
  date: Date;
  time: Date;
}

interface PrimarySlot extends DateTimeSlot {
  endDate: Date;
  endTime: Date;
}

interface Trainer {
  id: string;
  name: string;
}

export default function CreateSessionRequestScreen() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { isSmallScreen, padding, fontSize, iconSize } = useResponsive();
  const dispatch = useAppDispatch();

  const rawChildren = useAppSelector(selectChildren);
  const dayUsePrograms = useAppSelector(selectDayUsePrograms);

  // RTL Support
  const isRTL = i18n.language?.startsWith("ar");
  const dirRow = { flexDirection: isRTL ? "row-reverse" as const : "row" as const };
  const alignText = { textAlign: isRTL ? "right" as const : "left" as const };

  // Normalize children and programs for display
  const children = rawChildren as any[];
  const programs = useMemo(() => {
    const source = (dayUsePrograms as any[]) ?? [];
    return (source as any[]).map((p: any) => ({
      id: String(p.id),
      name: p.name?.en || p.name?.ar || p.title?.en || p.title?.ar || p.title || "Program",
    }));
  }, [dayUsePrograms]);

  // Form state
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [errors, setErrors] = useState({
    children: false,
    sessionType: false,
    startDate: false,
    trainingDays: false,
    trainingTime: false,
    locationUrl: false,
    villaNumber: false,
    streetName: false,
    compoundName: false,
    city: false,
  });

  // Form fields
  const [selectedChildren, setSelectedChildren] = useState<{ id: string; name: string }[]>([]);
  const [sessionType, setSessionType] = useState<string>("");
  const [sessionTypeName, setSessionTypeName] = useState<string>("");
  const [selectedTrainerId, setSelectedTrainerId] = useState<string>("");
  const [selectedTrainerName, setSelectedTrainerName] = useState<string>("");
  const [specialNotes, setSpecialNotes] = useState<string>("");
  const [locationUrl, setLocationUrl] = useState<string>("");
  const [villaNumber, setVillaNumber] = useState<string>("");
  const [streetName, setStreetName] = useState<string>("");
  const [compoundName, setCompoundName] = useState<string>("");
  const [city, setCity] = useState<string>("");

  // Date/Time slots (up to 3 options)
  const [primarySlot, setPrimarySlot] = useState<PrimarySlot>({
    date: new Date(),
    time: new Date(),
    endDate: new Date(),
    endTime: new Date(new Date().getTime() + 60 * 60 * 1000),
  });
  const [dateTimeSlots, setDateTimeSlots] = useState<DateTimeSlot[]>([
    { date: new Date(), time: new Date() },
    { date: new Date(), time: new Date() },
    { date: new Date(), time: new Date() },
  ]);

  // Training days selection
  const DAYS = [
    { key: 'saturday',  labelAr: 'السبت',    labelEn: 'Sat' },
    { key: 'sunday',    labelAr: 'الأحد',    labelEn: 'Sun' },
    { key: 'monday',    labelAr: 'الاثنين',  labelEn: 'Mon' },
    { key: 'tuesday',   labelAr: 'الثلاثاء', labelEn: 'Tue' },
    { key: 'wednesday', labelAr: 'الأربعاء', labelEn: 'Wed' },
    { key: 'thursday',  labelAr: 'الخميس',   labelEn: 'Thu' },
    { key: 'friday',    labelAr: 'الجمعة',   labelEn: 'Fri' },
  ];
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const toggleDay = (key: string) => {
    setSelectedDays((prev) => {
      const next = prev.includes(key) ? prev.filter((d) => d !== key) : [...prev, key];
      if (next.length > 0) setErrors((p) => ({ ...p, trainingDays: false }));
      return next;
    });
  };

  // Training time from / to
  const [trainingTimeFrom, setTrainingTimeFrom] = useState<Date>(new Date());
  const [trainingTimeTo, setTrainingTimeTo] = useState<Date>(new Date(new Date().getTime() + 60 * 60 * 1000));
  const [showTimeFromPicker, setShowTimeFromPicker] = useState(false);
  const [showTimeToPicker, setShowTimeToPicker] = useState(false);

  // Picker state
  const [showChildPicker, setShowChildPicker] = useState(false);
  const [showSessionTypePicker, setShowSessionTypePicker] = useState(false);
  const [showTrainerPicker, setShowTrainerPicker] = useState(false);
  const [activeDatePicker, setActiveDatePicker] = useState<number | null>(null);
  const [activeTimePicker, setActiveTimePicker] = useState<number | null>(null);
  const [activeEndTimePicker, setActiveEndTimePicker] = useState<boolean>(false);


  // Format date for display
  const formatDisplayDate = (date: Date): string => {
    return date.toLocaleDateString(isRTL ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Format time for display
  const formatDisplayTime = (date: Date): string => {
    return date.toLocaleTimeString(isRTL ? "ar-EG" : "en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Format date for API: dd-M-yyyy (as expected by backend)
  const formatApiDate = (date: Date): string => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${year}-${month}-${day}`; // YYYY-MM-DD per spec
  };

  // Format time for API
  const formatApiTime = (date: Date): string => {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}:00`;
  };

  useEffect(() => {
    dispatch(fetchChildren(undefined));
    dispatch(fetchDayUsePrograms(undefined as any));
    // Until real trainer IDs are available from backend, keep only "No Preference" to avoid invalid IDs
    setTrainers([
      { id: "", name: "No Preference" },
      // { id: "019ce7db-3149-7188-a67f-9f3ea8a7adf5", name: "" },
      // { id: "2", name: "Sara Ali" },
      // { id: "3", name: "Omar Hassan" },
    ]);
  }, [dispatch]);

  // Handle date change
  const onDateChange = (index: number) => (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setActiveDatePicker(null);
    }
    if (selectedDate) {
      if (index === 0) {
        setPrimarySlot((prev) => ({ ...prev, date: selectedDate, endDate: selectedDate }));
        const newSlots = [...dateTimeSlots];
        newSlots[index] = { ...newSlots[index], date: selectedDate };
        setDateTimeSlots(newSlots);
      } else {
        const newSlots = [...dateTimeSlots];
        newSlots[index] = { ...newSlots[index], date: selectedDate };
        setDateTimeSlots(newSlots);
      }
    }
  };

  // Handle time change
  const onTimeChange = (index: number) => (event: any, selectedTime?: Date) => {
    if (Platform.OS === "android") {
      setActiveTimePicker(null);
    }
    if (selectedTime) {
      if (index === 0) {
        setPrimarySlot((prev) => ({ ...prev, time: selectedTime, endTime: new Date(selectedTime.getTime() + 60 * 60 * 1000) }));
        const newSlots = [...dateTimeSlots];
        newSlots[index] = { ...newSlots[index], time: selectedTime };
        setDateTimeSlots(newSlots);
      } else {
        const newSlots = [...dateTimeSlots];
        newSlots[index] = { ...newSlots[index], time: selectedTime };
        setDateTimeSlots(newSlots);
      }
    }
  };

  const onEndTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === "android") setActiveEndTimePicker(false);
    if (selectedTime) {
      setPrimarySlot((prev) => ({ ...prev, endTime: selectedTime }));
      setActiveEndTimePicker(false);
    }
  };

  // Submit form
  const handleSubmit = async () => {
    const newErrors = {
      children: selectedChildren.length === 0,
      sessionType: !sessionType,
      startDate: false,
      trainingDays: selectedDays.length === 0,
      trainingTime: false,
      locationUrl: !locationUrl.trim(),
      villaNumber: !villaNumber.trim(),
      streetName: !streetName.trim(),
      compoundName: !compoundName.trim(),
      city: !city.trim(),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    setSubmitLoading(true);
    try {
      const notesWithExtras = [
        specialNotes,
        selectedTrainerId ? `Trainer Preference: ${selectedTrainerName}` : "",
        dateTimeSlots
          .slice(1)
          .map((slot, i) => `Alternative ${i + 1}: ${formatDisplayDate(slot.date)} at ${formatDisplayTime(slot.time)}`)
          .join(", "),
      ]
        .filter(Boolean)
        .join(" | ");

      const preferredTrainerId = selectedTrainerId || undefined;
      const requirementsText = specialNotes ?? "";

      await dispatch(createSessionRequest({
        childId: selectedChildren[0].id,
        clientIds: selectedChildren.map((c) => c.id),
        programId: sessionType,
        requestedDate: formatApiDate(primarySlot.date),
        requestedEndDate: formatApiDate(primarySlot.endDate),
        requestedTime: formatApiTime(trainingTimeFrom),
        requestedTimeTo: formatApiTime(trainingTimeTo),
        duration: 60,
        sessionType: "indoor",
        notes: notesWithExtras,
        requirementsAr: requirementsText,
        requirementsEn: requirementsText,
        preferredTrainerId,
        locationUrl: locationUrl.trim(),
        address: [villaNumber.trim(), streetName.trim(), compoundName.trim(), city.trim()].filter(Boolean).join(', '),
      } as any)).unwrap();
      setSubmitted(true);
      // بعد النجاح، أعد التوجيه تلقائياً لتجنّب بقاء شاشة النجاح معلّقة عند العودة
      setTimeout(() => {
        setSubmitted(false);
        router.replace("/(parent)/home");
      }, 50000);
    } catch (e: any) {
      Alert.alert("Error", e?.message || "Failed to submit request");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Success Screen
  if (submitted) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f0f7ff' }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: isSmallScreen ? 24 : 32 }}>
          {/* Success Icon */}
          <View style={{ 
            width: isSmallScreen ? 90 : 112, 
            height: isSmallScreen ? 90 : 112, 
            borderRadius: 56, 
            backgroundColor: '#22c55e', 
            alignItems: 'center', 
            justifyContent: 'center', 
            marginBottom: isSmallScreen ? 24 : 32,
            shadowColor: '#000',
            shadowOpacity: 0.15,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
            elevation: 4
          }}>
            <Ionicons name="checkmark" size={isSmallScreen ? 48 : 64} color="#FFF" />
          </View>

          {/* Success Message */}
          <Text style={[{ fontSize: fontSize['2xl'], fontWeight: 'bold', color: '#111827', textAlign: 'center', marginBottom: 8 }, alignText]}>
            {isRTL ? "تم إرسال رسالتك" : "Your message has been sent"}
          </Text>

          <Text style={{ color: '#9ca3af', textAlign: 'center', marginBottom: 4, fontSize: fontSize.base }}>
            {isRTL ? "وقت الرد المقدّر:" : "Estimated response time:"}
          </Text>
          <Text style={{ color: '#9ca3af', textAlign: 'center', marginBottom: isSmallScreen ? 12 : 16, fontSize: fontSize.base }}>
            {isRTL ? "24-48 ساعة" : "24-48 hours"}
          </Text>

          {/* Notification Note */}
          <View style={[{ alignItems: 'center', marginBottom: isSmallScreen ? 36 : 48 }, dirRow]}>
            <View style={[{ width: 3, height: 16, backgroundColor: '#3b82f6', borderRadius: 2 }, isRTL ? { marginLeft: 8 } : { marginRight: 8 }]} />
            <Text style={{ color: '#3b82f6', fontSize: fontSize.sm }}>
              {isRTL ? "سوف تتلقى إشعاراً عند المراجعة" : "You'll receive notification when reviewed"}
            </Text>
          </View>

          {/* Back Button */}
          <TouchableOpacity
            onPress={() => {
              setSubmitted(false);
              router.replace("/(parent)/home");
              // router.back();
            }}
            style={{
              backgroundColor: '#2563EB',
              borderRadius: isSmallScreen ? 10 : 12,
              paddingVertical: isSmallScreen ? 14 : 16,
              paddingHorizontal: isSmallScreen ? 40 : 48,
              width: '100%',
              maxWidth: isSmallScreen ? 280 : 320
            }}
          >
            <Text style={{ color: '#fff', fontWeight: 'bold', textAlign: 'center', fontSize: fontSize.base }}>
              {isRTL ? "العودة إلى الصفحة الرئيسية" : "BACK TO HOME PAGE"}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      {/* Header */}
      <View style={[{ 
        alignItems: 'center', 
        paddingHorizontal: padding.horizontal, 
        paddingVertical: isSmallScreen ? 12 : 16, 
        borderBottomWidth: 1, 
        borderBottomColor: '#f3f4f6' 
      }, dirRow]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ 
            width: isSmallScreen ? 36 : 40, 
            height: isSmallScreen ? 36 : 40, 
            borderRadius: 20, 
            borderWidth: 2, 
            borderColor: '#3b82f6', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}
        >
          <Ionicons name={isRTL ? "chevron-forward" : "chevron-back"} size={iconSize.md} color="#2563EB" />
        </TouchableOpacity>
        <Text style={[{ flex: 1, textAlign: 'center', fontSize: fontSize.lg, fontWeight: 'bold', color: '#111827' }, isRTL ? { marginLeft: isSmallScreen ? 36 : 40 } : { marginRight: isSmallScreen ? 36 : 40 }]}>
          {isRTL ? "طلب جلسات تدريبية" : "Training Sessions Request"}
        </Text>
      </View>

      <KeyboardAwareScrollView
        style={{ flex: 1, paddingHorizontal: padding.horizontal }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: isSmallScreen ? 28 : 36,
        }}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Child Selection */}
        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <View style={[{ alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }, dirRow]}>
            <Text style={[{ fontSize: fontSize.sm, fontWeight: '700', color: errors.children ? '#dc2626' : '#000' }, alignText]}>
              {isRTL ? "الأطفال" : "Children"}
            </Text>
            <TouchableOpacity
              onPress={() => setShowChildPicker(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#2563EB',
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
                gap: 4,
              }}
            >
              <Ionicons name="add" size={iconSize.sm} color="#fff" />
              <Text style={{ color: '#fff', fontSize: fontSize.sm, fontWeight: '600' }}>
                {isRTL ? "إضافة طفل" : "Add Child"}
              </Text>
            </TouchableOpacity>
          </View>
          {selectedChildren.length === 0 ? (
            <Text style={{ color: '#9ca3af', fontSize: fontSize.sm }}>
              {isRTL ? "لم يتم تحديد أي طفل بعد" : "No children selected yet"}
            </Text>
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {selectedChildren.map((child) => (
                <View
                  key={child.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#eff6ff',
                    borderWidth: 1,
                    borderColor: '#bfdbfe',
                    borderRadius: 20,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    gap: 6,
                  }}
                >
                  <Text style={{ color: '#1d4ed8', fontSize: fontSize.sm, fontWeight: '500' }}>
                    {child.name}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setSelectedChildren((prev) => prev.filter((c) => c.id !== child.id))}
                  >
                    <Ionicons name="close-circle" size={iconSize.sm} color="#93c5fd" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Session Type Selection */}
        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '700', color: errors.sessionType ? '#dc2626' : '#000', marginBottom: 8 }, alignText]}>
            {isRTL ? "ما نوع البرامج التدريبية التي ترغب بها؟" : "What Type Of training programs would you like?"}
          </Text>
          <TouchableOpacity
            onPress={() => setShowSessionTypePicker(true)}
            style={[{
              alignItems: 'center',
              justifyContent: 'space-between',
              borderWidth: 1,
              borderColor: errors.sessionType ? '#dc2626' : '#e5e7eb',
              borderRadius: isSmallScreen ? 10 : 12,
              paddingHorizontal: padding.horizontal,
              paddingVertical: isSmallScreen ? 14 : 16
            }, dirRow]}
          >
            <Text style={{ color: sessionType ? '#111827' : '#9ca3af', fontSize: fontSize.base }}>
              {sessionType ? sessionTypeName : (isRTL ? "حدد نوع البرامج التدريبية" : "Select Training Program Type")}
            </Text>
            <Ionicons name="chevron-down" size={iconSize.md} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* 1. Start Date */}
        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '700', color: '#000', marginBottom: 8 }, alignText]}>
            {isRTL ? "يبدأ البرنامج التدريبي في" : "Training Program Starts On"}
          </Text>
          <TouchableOpacity
            onPress={() => setActiveDatePicker(0)}
            style={[{
              alignItems: 'center',
              justifyContent: 'space-between',
              borderWidth: 1,
              borderColor: '#e5e7eb',
              borderRadius: isSmallScreen ? 10 : 12,
              paddingHorizontal: isSmallScreen ? 10 : 16,
              paddingVertical: isSmallScreen ? 12 : 16,
            }, dirRow]}
          >
            <Text style={{ color: '#111827', fontSize: fontSize.base }}>
              {formatDisplayDate(dateTimeSlots[0].date)}
            </Text>
            <Ionicons name="calendar-outline" size={iconSize.md} color="#2563EB" />
          </TouchableOpacity>
        </View>

        {/* 2. Training Days */}
        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '700', color: errors.trainingDays ? '#dc2626' : '#000', marginBottom: 10 }, alignText]}>
            {isRTL ? "أيام التدريب" : "Training Days"}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {DAYS.map((day) => {
              const selected = selectedDays.includes(day.key);
              return (
                <TouchableOpacity
                  key={day.key}
                  onPress={() => toggleDay(day.key)}
                  style={{
                    paddingHorizontal: isSmallScreen ? 12 : 14,
                    paddingVertical: isSmallScreen ? 8 : 10,
                    borderRadius: 20,
                    borderWidth: 1.5,
                    borderColor: selected ? '#2563EB' : '#e5e7eb',
                    backgroundColor: selected ? '#eff6ff' : '#fff',
                  }}
                >
                  <Text style={{
                    fontSize: fontSize.sm,
                    fontWeight: selected ? '600' : '400',
                    color: selected ? '#2563EB' : '#6b7280',
                  }}>
                    {isRTL ? day.labelAr : day.labelEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 3. Training Time From / To */}
        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '700', color: '#000', marginBottom: 8 }, alignText]}>
            {isRTL ? "وقت التدريب من وإلى" : "Training Time From / To"}
          </Text>
          <View style={[{ gap: isSmallScreen ? 8 : 12 }, dirRow]}>
            <TouchableOpacity
              onPress={() => setShowTimeFromPicker(true)}
              style={[{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'space-between',
                borderWidth: 1,
                borderColor: '#e5e7eb',
                borderRadius: isSmallScreen ? 10 : 12,
                paddingHorizontal: isSmallScreen ? 10 : 16,
                paddingVertical: isSmallScreen ? 12 : 16,
              }, dirRow]}
            >
              <Text style={{ color: '#111827', fontSize: fontSize.sm }}>
                {formatDisplayTime(trainingTimeFrom)}
              </Text>
              <Ionicons name="time-outline" size={iconSize.md} color="#2563EB" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowTimeToPicker(true)}
              style={[{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'space-between',
                borderWidth: 1,
                borderColor: '#e5e7eb',
                borderRadius: isSmallScreen ? 10 : 12,
                paddingHorizontal: isSmallScreen ? 10 : 16,
                paddingVertical: isSmallScreen ? 12 : 16,
              }, dirRow]}
            >
              <Text style={{ color: '#111827', fontSize: fontSize.sm }}>
                {formatDisplayTime(trainingTimeTo)}
              </Text>
              <Ionicons name="time-outline" size={iconSize.md} color="#2563EB" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Trainer Preference */}
        {/* <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '500', color: '#374151', marginBottom: 8 }, alignText]}>
            {isRTL ? "تفضيل المدرب؟" : "Trainer Preference?"}
          </Text>
          <TouchableOpacity
            onPress={() => setShowTrainerPicker(true)}
            style={[{
              alignItems: 'center',
              justifyContent: 'space-between',
              borderWidth: 1,
              borderColor: '#e5e7eb',
              borderRadius: isSmallScreen ? 10 : 12,
              paddingHorizontal: padding.horizontal,
              paddingVertical: isSmallScreen ? 14 : 16
            }, dirRow]}
          >
            <Text style={{ color: '#111827', fontSize: fontSize.base }}>
              {selectedTrainerId === "" && !selectedTrainerName
                ? (isRTL ? "لا يوجد تفضيل" : "No Preference")
                : selectedTrainerName || (isRTL ? "لا يوجد تفضيل" : "No Preference")}
            </Text>
            <Ionicons name="chevron-down" size={iconSize.md} color="#9CA3AF" />
          </TouchableOpacity>
        </View> */}

        {/* Location URL */}
        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '700', color: errors.locationUrl ? '#dc2626' : '#000', marginBottom: 8 }, alignText]}>
            {isRTL ? "رابط الموقع (رابط خرائط جوجل)" : "Location URL (Google Maps link)"}
          </Text>
          <TextInput
            value={locationUrl}
            onChangeText={(v) => { setLocationUrl(v); if (v.trim()) setErrors((p) => ({ ...p, locationUrl: false })); }}
            placeholder={isRTL ? "https://maps.app.goo.gl/..." : "https://maps.app.goo.gl/..."}
            placeholderTextColor="#9CA3AF"
            keyboardType="url"
            autoCapitalize="none"
            style={[{
              borderWidth: 1,
              borderColor: errors.locationUrl ? '#dc2626' : '#e5e7eb',
              borderRadius: isSmallScreen ? 10 : 12,
              paddingHorizontal: padding.horizontal,
              paddingVertical: isSmallScreen ? 14 : 16,
              color: '#111827',
              fontSize: fontSize.base,
            }, alignText]}
          />
        </View>

        {/* Address Fields */}


         <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.base, fontWeight: '700', color: '#000', marginBottom: 8 }, alignText]}>
            {isRTL ? "معلومات العنوان" : "Address Information"}
          </Text>
          
        </View>

        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '500', color: errors.villaNumber ? '#dc2626' : '#374151', marginBottom: 8 }, alignText]}>
            {isRTL ? "رقم الفيلا" : "Villa Number"}
          </Text>
          <TextInput
            value={villaNumber}
            onChangeText={(v) => { setVillaNumber(v); if (v.trim()) setErrors((p) => ({ ...p, villaNumber: false })); }}
            placeholder={isRTL ? "مثال: 12" : "e.g. 12"}
            placeholderTextColor="#9CA3AF"
            style={[{ borderWidth: 1, borderColor: errors.villaNumber ? '#dc2626' : '#e5e7eb', borderRadius: isSmallScreen ? 10 : 12, paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 14 : 16, color: '#111827', fontSize: fontSize.base }, alignText]}
          />
        </View>

        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '500', color: errors.streetName ? '#dc2626' : '#374151', marginBottom: 8 }, alignText]}>
            {isRTL ? "اسم الشارع" : "Street Name"}
          </Text>
          <TextInput
            value={streetName}
            onChangeText={(v) => { setStreetName(v); if (v.trim()) setErrors((p) => ({ ...p, streetName: false })); }}
            placeholder={isRTL ? "مثال: شارع النيل" : "e.g. Nile Street"}
            placeholderTextColor="#9CA3AF"
            style={[{ borderWidth: 1, borderColor: errors.streetName ? '#dc2626' : '#e5e7eb', borderRadius: isSmallScreen ? 10 : 12, paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 14 : 16, color: '#111827', fontSize: fontSize.base }, alignText]}
          />
        </View>

        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '500', color: errors.compoundName ? '#dc2626' : '#374151', marginBottom: 8 }, alignText]}>
            {isRTL ? "اسم الكمبوند" : "Compound Name"}
          </Text>
          <TextInput
            value={compoundName}
            onChangeText={(v) => { setCompoundName(v); if (v.trim()) setErrors((p) => ({ ...p, compoundName: false })); }}
            placeholder={isRTL ? "مثال: المنشية" : "e.g. Al Manshia"}
            placeholderTextColor="#9CA3AF"
            style={[{ borderWidth: 1, borderColor: errors.compoundName ? '#dc2626' : '#e5e7eb', borderRadius: isSmallScreen ? 10 : 12, paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 14 : 16, color: '#111827', fontSize: fontSize.base }, alignText]}
          />
        </View>

        <View style={{ marginTop: isSmallScreen ? 12 : 16 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '500', color: errors.city ? '#dc2626' : '#374151', marginBottom: 8 }, alignText]}>
            {isRTL ? "المدينة" : "City"}
          </Text>
          <TextInput
            value={city}
            onChangeText={(v) => { setCity(v); if (v.trim()) setErrors((p) => ({ ...p, city: false })); }}
            placeholder={isRTL ? "مثال: القاهرة" : "e.g. Cairo"}
            placeholderTextColor="#9CA3AF"
            style={[{ borderWidth: 1, borderColor: errors.city ? '#dc2626' : '#e5e7eb', borderRadius: isSmallScreen ? 10 : 12, paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 14 : 16, color: '#111827', fontSize: fontSize.base }, alignText]}
          />
        </View>

        {/* Special Notes */}
        <View style={{ marginTop: isSmallScreen ? 12 : 16, marginBottom: isSmallScreen ? 20 : 24 }}>
          <Text style={[{ fontSize: fontSize.sm, fontWeight: '700', color: '#000', marginBottom: 8 }, alignText]}>
            {isRTL ? "الطلبات الخاصة أو الملاحظات" : "Special Requests Or Notes"}
          </Text>
          <TextInput
            multiline
            numberOfLines={4}
            value={specialNotes}
            onChangeText={setSpecialNotes}
            placeholder={isRTL ? "على سبيل المثال، التركيز على تدريب القوة، والتعافي من الإصابات..." : "E.G., Focus On Strength Training, Injury Recovery..."}
            placeholderTextColor="#9CA3AF"
            style={[{ 
              borderWidth: 1, 
              borderColor: '#e5e7eb', 
              borderRadius: isSmallScreen ? 10 : 12, 
              paddingHorizontal: padding.horizontal, 
              paddingVertical: isSmallScreen ? 12 : 16, 
              color: '#111827', 
              minHeight: isSmallScreen ? 80 : 100,
              fontSize: fontSize.base,
              textAlignVertical: 'top'
            }, alignText]}
          />
        </View>
         {/* Submit Button */}
      <View style={{ paddingHorizontal: padding.horizontal, paddingBottom: isSmallScreen ? 20 : 24 }}>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={submitLoading}
          style={{
            backgroundColor: '#2563EB',
            borderRadius: isSmallScreen ? 10 : 12,
            paddingVertical: isSmallScreen ? 14 : 16,
            alignItems: 'center'
          }}
        >
          {submitLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: fontSize.base }}>
              {isRTL ? "إرسال الطلب" : "SUBMIT REQUEST"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
      </KeyboardAwareScrollView>

      

      {/* Child Picker Modal */}
      <Modal
        visible={showChildPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowChildPicker(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: padding.horizontal, maxHeight: '50%' }}>
            <View style={[{ alignItems: 'center', justifyContent: 'space-between', marginBottom: isSmallScreen ? 12 : 16 }, dirRow]}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: 'bold' }}>
                {isRTL ? "حدد الطفل" : "Select Child"}
              </Text>
              <TouchableOpacity onPress={() => setShowChildPicker(false)}>
                <Ionicons name="close" size={iconSize.lg} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {children.length === 0 ? (
                <Text style={{ color: '#6b7280', textAlign: 'center', paddingVertical: isSmallScreen ? 12 : 16, fontSize: fontSize.base }}>
                  {isRTL ? "لم يتم العثور على أطفال" : "No children found"}
                </Text>
              ) : (
                children.map((child) => {
                  const id = String(child?.id);
                  const pickName = (val: any) =>
                    typeof val === "object" && val !== null
                      ? val?.en || val?.ar || ""
                      : val || "";
                  const name = `${pickName(child?.first_name)} ${pickName(child?.last_name)}`.trim();
                  const selected = selectedChildren.some((c) => c.id === id);
                  return (
                    <TouchableOpacity
                      key={id}
                      onPress={() => {
                        setSelectedChildren((prev) => {
                          const next = selected
                            ? prev.filter((c) => c.id !== id)
                            : [...prev, { id, name: name || "Child" }];
                          if (next.length > 0) setErrors((p) => ({ ...p, children: false }));
                          return next;
                        });
                      }}
                      style={[{
                        paddingVertical: isSmallScreen ? 12 : 16,
                        paddingHorizontal: padding.horizontal,
                        borderRadius: isSmallScreen ? 10 : 12,
                        marginBottom: 8,
                        backgroundColor: selected ? '#eff6ff' : '#f3f4f6',
                        borderWidth: selected ? 1 : 0,
                        borderColor: selected ? '#bfdbfe' : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }, dirRow]}
                    >
                      <Text style={{ color: selected ? '#1d4ed8' : '#1f2937', fontWeight: selected ? '600' : '400', fontSize: fontSize.base }}>
                        {name || "Unnamed Child"}
                      </Text>
                      {selected && <Ionicons name="checkmark-circle" size={iconSize.md} color="#2563EB" />}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setShowChildPicker(false)}
              style={{ backgroundColor: '#2563EB', borderRadius: isSmallScreen ? 10 : 12, paddingVertical: isSmallScreen ? 12 : 14, alignItems: 'center', marginTop: 12 }}
            >
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.base }}>{isRTL ? "تم" : "Done"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Session Type Picker Modal */}
      <Modal
        visible={showSessionTypePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSessionTypePicker(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: padding.horizontal, maxHeight: '50%' }}>
            <View style={[{ alignItems: 'center', justifyContent: 'space-between', marginBottom: isSmallScreen ? 12 : 16 }, dirRow]}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: 'bold' }}>
                {isRTL ? "حدد نوع الجلسة" : "Select Session Type"}
              </Text>
              <TouchableOpacity onPress={() => setShowSessionTypePicker(false)}>
                <Ionicons name="close" size={iconSize.lg} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {programs.length === 0 ? (
                <Text style={{ color: '#6b7280', textAlign: 'center', paddingVertical: isSmallScreen ? 12 : 16, fontSize: fontSize.base }}>
                  {isRTL ? "لم يتم العثور على برامج" : "No programs found"}
                </Text>
              ) : (
                programs.map((program) => {
                  const selected = sessionType === program.id;
                  return (
                    <TouchableOpacity
                      key={program.id}
                      onPress={() => {
                        setSessionType(program.id);
                        setSessionTypeName(program.name);
                        setErrors((p) => ({ ...p, sessionType: false }));
                        setShowSessionTypePicker(false);
                      }}
                      style={{
                        paddingVertical: isSmallScreen ? 12 : 16,
                        paddingHorizontal: padding.horizontal,
                        borderRadius: isSmallScreen ? 10 : 12,
                        marginBottom: 8,
                        backgroundColor: selected ? '#eff6ff' : '#f3f4f6',
                        borderWidth: selected ? 1 : 0,
                        borderColor: selected ? '#bfdbfe' : 'transparent',
                      }}
                    >
                      <Text
                        style={{
                          color: selected ? '#1d4ed8' : '#1f2937',
                          fontWeight: selected ? '600' : '400',
                          fontSize: fontSize.base,
                        }}
                      >
                        {program.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Trainer Picker Modal */}
      <Modal
        visible={showTrainerPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTrainerPicker(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: padding.horizontal, maxHeight: '50%' }}>
            <View style={[{ alignItems: 'center', justifyContent: 'space-between', marginBottom: isSmallScreen ? 12 : 16 }, dirRow]}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: 'bold' }}>
                {isRTL ? "حدد المدرب" : "Select Trainer"}
              </Text>
              <TouchableOpacity onPress={() => setShowTrainerPicker(false)}>
                <Ionicons name="close" size={iconSize.lg} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {trainers.map((trainer) => {
                const selected = selectedTrainerId === trainer.id;
                const trainerDisplayName = trainer.id === ""
                  ? (isRTL ? "لا يوجد تفضيل" : "No Preference")
                  : trainer.name;
                return (
                  <TouchableOpacity
                    key={trainer.id || "no-pref"}
                    onPress={() => {
                      setSelectedTrainerId(trainer.id);
                      setSelectedTrainerName(trainerDisplayName);
                      setShowTrainerPicker(false);
                    }}
                    style={{ 
                      paddingVertical: isSmallScreen ? 12 : 16, 
                      paddingHorizontal: padding.horizontal, 
                      borderRadius: isSmallScreen ? 10 : 12, 
                      marginBottom: 8, 
                      backgroundColor: selected ? '#eff6ff' : '#f3f4f6',
                      borderWidth: selected ? 1 : 0,
                      borderColor: selected ? '#bfdbfe' : 'transparent'
                    }}
                  >
                    <Text
                      style={{
                        color: selected ? '#1d4ed8' : '#1f2937',
                        fontWeight: selected ? '600' : '400',
                        fontSize: fontSize.base
                      }}
                    >
                      {trainerDisplayName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Date Pickers */}
      {activeDatePicker !== null && (
        <>
          <DateTimePicker
            value={dateTimeSlots[activeDatePicker].date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onDateChange(activeDatePicker)}
            minimumDate={new Date()}
          />
          {Platform.OS === "ios" && (
            <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: padding.horizontal, borderTopWidth: 1, borderTopColor: '#e5e7eb' }}>
              <TouchableOpacity
                onPress={() => setActiveDatePicker(null)}
                style={{ backgroundColor: '#2563EB', borderRadius: isSmallScreen ? 10 : 12, paddingVertical: isSmallScreen ? 10 : 12, alignItems: 'center' }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.base }}>{isRTL ? "تم" : "Done"}</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      {/* Time Pickers */}
  {activeTimePicker !== null && (
    <>
      <DateTimePicker
        value={dateTimeSlots[activeTimePicker].time}
        mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onTimeChange(activeTimePicker)}
          />
          {Platform.OS === "ios" && (
            <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: padding.horizontal, borderTopWidth: 1, borderTopColor: '#e5e7eb' }}>
              <TouchableOpacity
                onPress={() => setActiveTimePicker(null)}
                style={{ backgroundColor: '#2563EB', borderRadius: isSmallScreen ? 10 : 12, paddingVertical: isSmallScreen ? 10 : 12, alignItems: 'center' }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.base }}>{isRTL ? "تم" : "Done"}</Text>
              </TouchableOpacity>
            </View>
        )}
      </>
    )}

      {/* End Time Picker */}
      {activeEndTimePicker && (
        <>
          <DateTimePicker
            value={primarySlot.endTime}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onEndTimeChange}
          />
          {Platform.OS === "ios" && (
            <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: padding.horizontal, borderTopWidth: 1, borderTopColor: '#e5e7eb' }}>
              <TouchableOpacity
                onPress={() => setActiveEndTimePicker(false)}
                style={{ backgroundColor: '#2563EB', borderRadius: isSmallScreen ? 10 : 12, paddingVertical: isSmallScreen ? 10 : 12, alignItems: 'center' }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.base }}>{isRTL ? "تم" : "Done"}</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      {/* Training Time From Picker */}
      {showTimeFromPicker && (
        <>
          <DateTimePicker
            value={trainingTimeFrom}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(_event: any, selectedTime?: Date) => {
              if (Platform.OS === "android") setShowTimeFromPicker(false);
              if (selectedTime) setTrainingTimeFrom(selectedTime);
            }}
          />
          {Platform.OS === "ios" && (
            <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: padding.horizontal, borderTopWidth: 1, borderTopColor: '#e5e7eb' }}>
              <TouchableOpacity
                onPress={() => setShowTimeFromPicker(false)}
                style={{ backgroundColor: '#2563EB', borderRadius: isSmallScreen ? 10 : 12, paddingVertical: isSmallScreen ? 10 : 12, alignItems: 'center' }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.base }}>{isRTL ? "تم" : "Done"}</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      {/* Training Time To Picker */}
      {showTimeToPicker && (
        <>
          <DateTimePicker
            value={trainingTimeTo}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(_event: any, selectedTime?: Date) => {
              if (Platform.OS === "android") setShowTimeToPicker(false);
              if (selectedTime) setTrainingTimeTo(selectedTime);
            }}
          />
          {Platform.OS === "ios" && (
            <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: padding.horizontal, borderTopWidth: 1, borderTopColor: '#e5e7eb' }}>
              <TouchableOpacity
                onPress={() => setShowTimeToPicker(false)}
                style={{ backgroundColor: '#2563EB', borderRadius: isSmallScreen ? 10 : 12, paddingVertical: isSmallScreen ? 10 : 12, alignItems: 'center' }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: fontSize.base }}>{isRTL ? "تم" : "Done"}</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}
