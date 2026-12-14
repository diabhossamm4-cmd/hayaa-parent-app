/**
 * Payment Screen
 * View invoice details, select payment method, enter card info, and see success
 */

import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    AppState,
    Animated,
    Easing,
    KeyboardAvoidingView,
    Linking,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useResponsive } from "../../../src/hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "../../../src/store/hooks";
import {
    fetchInvoices,
    makePayment,
    selectInvoices,
    selectPaymentsLoading,
} from "../../../src/store/slices/paymentsSlice";

type PaymentMethod = "card" | "cash" | null;
type ScreenState = "details" | "processing" | "success";


export default function PaymentScreen() {
  const { t, i18n } = useTranslation();
  const params = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isSmallScreen, padding, fontSize, iconSize, cardBorderRadius } = useResponsive();

  // RTL Support
  const isRTL = i18n.language?.startsWith("ar");
  const dirRow = { flexDirection: isRTL ? "row-reverse" as const : "row" as const };
  const alignText = { textAlign: isRTL ? "right" as const : "left" as const };

  const invoices = useAppSelector(selectInvoices);
  const isLoading = useAppSelector(selectPaymentsLoading);
  
  const invoice = invoices.find((inv) => inv.id === params.id);

  const [screenState, setScreenState] = useState<ScreenState>("details");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null);
  const waitingForPaymentRef = useRef(false);

  // Reset state when invoice changes
  useEffect(() => {
    setScreenState("details");
    setPaymentMethod(null);
    waitingForPaymentRef.current = false;
  }, [params.id]);

  // Animation for processing - use useRef to prevent recreation
  const spinValue = React.useRef(new Animated.Value(0)).current;
  const scaleValue = React.useRef(new Animated.Value(0)).current;
  const spinAnimationRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const scaleAnimationRef = React.useRef<Animated.CompositeAnimation | null>(null);

  // Track mounted state
  const isMountedRef = useRef(true);

  // Load invoices if not already loaded
  useEffect(() => {
    if (invoices.length === 0) {
      dispatch(fetchInvoices());
    }
  }, [dispatch, invoices.length]);

  // When app comes back from Stripe browser, refresh invoices and check status
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (nextState) => {
      if (nextState === 'active' && waitingForPaymentRef.current) {
        waitingForPaymentRef.current = false;
        const result = await dispatch(fetchInvoices()).unwrap() as any[];
        const updated = result?.find((inv: any) => inv.id === params.id);
        if (updated?.status === 'paid' || updated?.status === 'partially_paid') {
          setScreenState('success');
        }
      }
    });
    return () => sub.remove();
  }, [dispatch, params.id]);

  // Cleanup animations on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      spinAnimationRef.current?.stop();
      scaleAnimationRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (screenState === "processing") {
      // Stop any existing animation
      spinAnimationRef.current?.stop();
      
      // Reset and start spin animation
      spinValue.setValue(0);
      spinAnimationRef.current = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      spinAnimationRef.current.start();

      return () => {
        spinAnimationRef.current?.stop();
      };
    }
  }, [screenState, spinValue]);

  useEffect(() => {
    if (screenState === "success") {
      // Stop spin animation if still running
      spinAnimationRef.current?.stop();
      
      // Scale animation for success checkmark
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

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const handlePlaceOrder = async () => {
    if (!paymentMethod || !invoice) return;
    
    setScreenState("processing");

    try {
      const result: any = await dispatch(makePayment({
        invoiceId: params.id!,
        clientId: invoice.client_id,
        currency: invoice.currency || 'EGP',
        gateway: 'stripe',
      })).unwrap();

      const paymentUrl = result?.data?.payment_url ?? result?.payment_url;
if (paymentUrl) {
        waitingForPaymentRef.current = true;
        setScreenState("details");
        await Linking.openURL(paymentUrl);
      } else {
        setScreenState("success");
      }
    } catch (error: any) {
      setScreenState("details");
      console.error("Payment error:", error);
    }
  };

  const generateRefNumber = () => {
    return `000${Math.floor(Math.random() * 1000000000).toString().padStart(9, "0")}`;
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    return now.toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).replace(",", ",");
  };

  if (!invoice) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  // Processing Screen
  if (screenState === "processing") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center", alignItems: "center", paddingHorizontal: padding.horizontal }}>
        <Text style={{ fontSize: fontSize["2xl"], color: "#22c55e", fontWeight: "600", textAlign: "center", marginBottom: isSmallScreen ? 40 : 60 }}>
          {t("parent.payments.processing")}
        </Text>
        
        <Animated.View
          style={{
            width: isSmallScreen ? 140 : 180,
            height: isSmallScreen ? 140 : 180,
            borderRadius: isSmallScreen ? 70 : 90,
            backgroundColor: "#38bdf8",
            justifyContent: "center",
            alignItems: "center",
            transform: [{ rotate: spin }],
          }}
        >
          <View style={{
            width: isSmallScreen ? 100 : 130,
            height: isSmallScreen ? 100 : 130,
            borderRadius: isSmallScreen ? 50 : 65,
            backgroundColor: "#facc15",
            transform: [{ rotate: "45deg" }],
          }} />
        </Animated.View>
      </SafeAreaView>
    );
  }

  // Success Screen
  if (screenState === "success") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 20 : 30 }}
        >
          {/* Success Checkmark */}
          <View style={{ alignItems: "center", marginBottom: isSmallScreen ? 24 : 32 }}>
            <Animated.View
              style={{
                width: isSmallScreen ? 100 : 120,
                height: isSmallScreen ? 100 : 120,
                borderRadius: isSmallScreen ? 50 : 60,
                backgroundColor: "#22c55e",
                justifyContent: "center",
                alignItems: "center",
                transform: [{ scale: scaleValue }],
                shadowColor: "#22c55e",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.4,
                shadowRadius: 16,
                elevation: 8,
              }}
            >
              <Ionicons name="checkmark" size={isSmallScreen ? 60 : 70} color="#fff" />
            </Animated.View>
          </View>

          <Text style={{ fontSize: fontSize["2xl"], fontWeight: "bold", color: "#111827", textAlign: "center", marginBottom: isSmallScreen ? 24 : 32 }}>
            {t("parent.payments.success")}
          </Text>

          {/* Receipt Details */}
          <View style={{ backgroundColor: "#fff", borderRadius: cardBorderRadius, padding: isSmallScreen ? 16 : 20, marginBottom: isSmallScreen ? 16 : 20, borderWidth: 1, borderColor: "#e5e7eb" }}>
            {/* Ref Number */}
            <View style={[{ justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.payments.refNumber")}
              </Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>
                {generateRefNumber()}
              </Text>
            </View>

            {/* Payment Time */}
            <View style={[{ justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.payments.paymentTime")}
              </Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>
                {getCurrentDateTime()}
              </Text>
            </View>

            {/* Payment Method */}
            <View style={[{ justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.payments.paymentMethod")}
              </Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>
                {paymentMethod === "card" ? t("parent.payments.creditCard") : t("parent.payments.cash")}
              </Text>
            </View>

            {/* Sender Name */}
            <View style={[{ justifyContent: "space-between", paddingVertical: 12 }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.payments.senderName")}
              </Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>
                {invoice.childName}
              </Text>
            </View>

            {/* Dashed Separator */}
            <View style={{ borderTopWidth: 1, borderStyle: "dashed", borderTopColor: "#d1d5db", marginVertical: 12 }} />

            {/* Amount */}
            <View style={[{ justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.payments.amount")}
              </Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "bold", color: "#111827" }}>
                {invoice.currency} {invoice.total.toFixed(2)}
              </Text>
            </View>

            {/* Admin Fee */}
            <View style={[{ justifyContent: "space-between", paddingVertical: 12 }, dirRow]}>
              <Text style={{ fontSize: fontSize.sm, color: "#6b7280" }}>
                {t("parent.payments.adminFee")}
              </Text>
              <Text style={{ fontSize: fontSize.sm, fontWeight: "600", color: "#111827" }}>
                {invoice.currency} {invoice.tax?.toFixed(2) || "0.00"}
              </Text>
            </View>
          </View>

          {/* Get PDF Receipt */}
          <TouchableOpacity style={[{ alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 16 }, dirRow]}>
            <Ionicons name="download-outline" size={iconSize.md} color="#2563EB" />
            <Text style={{ fontSize: fontSize.base, color: "#2563EB", fontWeight: "600" }}>
              {t("parent.payments.getPdfReceipt")}
            </Text>
          </TouchableOpacity>

          {/* Back to Home Button */}
          <TouchableOpacity
            style={{
              backgroundColor: "#2563EB",
              borderRadius: cardBorderRadius,
              paddingVertical: isSmallScreen ? 14 : 16,
              alignItems: "center",
              marginTop: isSmallScreen ? 16 : 24,
            }}
            onPress={() => router.replace("/(parent)/home")}
          >
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: fontSize.base }}>
              {t("parent.payments.backToHome")}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Main Payment Details Screen
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Header */}
        <View style={[{ alignItems: "center", paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 12 : 16, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" }, dirRow]}>
          <TouchableOpacity
            onPress={() => router.replace("/(parent)/payments")}
            // onPress={() => router.back()}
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
          <Text style={{ flex: 1, fontSize: fontSize.lg, fontWeight: "600", color: "#111827", textAlign: "center" }}>
            {t("parent.payments.title")}
          </Text>
          <View style={{ width: isSmallScreen ? 36 : 40 }} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 16 : 20 }}>
          {/* Total Due */}
          <View style={{ marginBottom: isSmallScreen ? 16 : 20, alignItems: isRTL ? "flex-end" : "flex-start" }}>
            <Text style={[{ fontSize: fontSize.sm, color: "#6b7280", marginBottom: 4 }, alignText]}>
              {t("parent.payments.totalDue")}
            </Text>
            <View style={[{ alignItems: "baseline", gap: 8 }, dirRow]}>
              <Text style={{ fontSize: isSmallScreen ? 40 : 48, fontWeight: "bold", color: "#2563EB" }}>
                {invoice.total.toFixed(2)}
              </Text>
              <Text style={{ fontSize: fontSize.lg, fontWeight: "600", color: "#2563EB" }}>
                {invoice.currency}
              </Text>
            </View>
          </View>

          {/* Invoice Info Card */}
          <View style={{
            backgroundColor: "#fff",
            borderRadius: cardBorderRadius,
            padding: isSmallScreen ? 14 : 16,
            marginBottom: isSmallScreen ? 20 : 24,
            borderWidth: 1,
            borderColor: "#e5e7eb",
            borderLeftWidth: 4,
            borderLeftColor: "#2563EB",
          }}>
            <Text style={[{ fontSize: fontSize.sm, color: "#374151", marginBottom: 4 }, alignText]}>
              {t("parent.payments.invoice")} #{invoice.invoiceNumber}
            </Text>
            <Text style={[{ fontSize: fontSize.sm, color: "#374151", marginBottom: 4 }, alignText]}>
              {t("parent.payments.session")}: {invoice.childName} ({invoice.items[0]?.description || ""})
            </Text>
            <Text style={[{ fontSize: fontSize.sm, color: "#374151", marginBottom: 4 }, alignText]}>
              {t("parent.payments.amountLabel")}: {invoice.currency} {invoice.total.toFixed(2)}
            </Text>
            <Text style={[{ fontSize: fontSize.sm, color: "#374151" }, alignText]}>
              {t("parent.payments.dueDate")}: {new Date(invoice.dueDate).toLocaleDateString()}
            </Text>
          </View>

          {/* Payment Method Section */}
          <Text style={[{ fontSize: fontSize.base, fontWeight: "600", color: "#111827", marginBottom: isSmallScreen ? 12 : 16 }, alignText]}>
            {t("parent.payments.paymentMethod")}
          </Text>

          {/* Credit Card Option */}
          <TouchableOpacity
            style={{
              borderRadius: cardBorderRadius,
              borderWidth: 1,
              borderColor: paymentMethod === "card" ? "#2563EB" : "#e5e7eb",
              padding: isSmallScreen ? 14 : 16,
              marginBottom: isSmallScreen ? 10 : 12,
              backgroundColor: paymentMethod === "card" ? "#eff6ff" : "#fff",
            }}
            onPress={() => setPaymentMethod("card")}
          >
            <View style={[{ alignItems: "center", gap: 12 }, dirRow]}>
              <View style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: paymentMethod === "card" ? "#2563EB" : "#d1d5db",
                justifyContent: "center",
                alignItems: "center",
              }}>
                {paymentMethod === "card" && (
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#2563EB" }} />
                )}
              </View>
              <Text style={{ fontSize: fontSize.base, color: "#111827", flex: 1 }}>
                {t("parent.payments.creditCard")}
              </Text>
            </View>

          </TouchableOpacity>

          {/* Cash Option */}
          {/* <TouchableOpacity
            style={{
              borderRadius: cardBorderRadius,
              borderWidth: 1,
              borderColor: paymentMethod === "cash" ? "#2563EB" : "#e5e7eb",
              padding: isSmallScreen ? 14 : 16,
              marginBottom: isSmallScreen ? 24 : 32,
              backgroundColor: paymentMethod === "cash" ? "#eff6ff" : "#fff",
            }}
            onPress={() => setPaymentMethod("cash")}
          >
            <View style={[{ alignItems: "center", gap: 12 }, dirRow]}>
              <View style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: paymentMethod === "cash" ? "#2563EB" : "#d1d5db",
                justifyContent: "center",
                alignItems: "center",
              }}>
                {paymentMethod === "cash" && (
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#2563EB" }} />
                )}
              </View>
              <Text style={{ fontSize: fontSize.base, color: "#111827", flex: 1 }}>
                {t("parent.payments.cash")}
              </Text>
            </View>
          </TouchableOpacity> */}

          {/* Place Order Button */}
          <TouchableOpacity
            style={{
              backgroundColor: paymentMethod ? "#2563EB" : "#93c5fd",
              borderRadius: cardBorderRadius,
              paddingVertical: isSmallScreen ? 14 : 16,
              alignItems: "center",
              opacity: paymentMethod ? 1 : 0.7,
            }}
            onPress={handlePlaceOrder}
            disabled={!paymentMethod || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: "#fff", fontWeight: "bold", fontSize: fontSize.base }}>
                {t("parent.payments.placeOrder")}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
