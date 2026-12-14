/**
 * Payments Screen
 * View invoices and payment history
 */

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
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
import { useResponsive } from "../../src/hooks/useResponsive";
import { changeLanguage } from "../../src/locales/i18n.config";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import {
  fetchInvoices,
  fetchMoreInvoices,
  fetchPayments,
  selectInvoices,
  selectPaymentsCurrentPage,
  selectPaymentsError,
  selectPaymentsLastPage,
  selectPaymentsLoading,
  selectPaymentsLoadingMore,
} from "../../src/store/slices/paymentsSlice";
import {
  fetchChildren,
  selectChildren,
} from "../../src/store/slices/parentSlice";

export default function PaymentsScreen() {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const router = useRouter();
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
  const marginStart = isRTL ? { marginRight: 8 } : { marginLeft: 8 };

  const invoices = useAppSelector(selectInvoices);
  const isLoading = useAppSelector(selectPaymentsLoading);
  const isLoadingMore = useAppSelector(selectPaymentsLoadingMore);
  const currentPage = useAppSelector(selectPaymentsCurrentPage);
  const lastPage = useAppSelector(selectPaymentsLastPage);
  const error = useAppSelector(selectPaymentsError);

  const hasMore = currentPage < lastPage;

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      dispatch(fetchMoreInvoices(currentPage + 1));
    }
  };
  const children = useAppSelector(selectChildren);

  const getChildName = (clientId: string) => {
    const child = children?.find((c: any) => c.id === clientId);
    if (!child) return null;
    const fn = typeof child.first_name === 'object' ? (isRTL ? child.first_name?.ar : child.first_name?.en) : child.first_name;
    const ln = typeof child.last_name === 'object' ? (isRTL ? child.last_name?.ar : child.last_name?.en) : child.last_name;
    return [fn, ln].filter(Boolean).join(' ');
  };

  useEffect(() => {
    dispatch(fetchInvoices());
    dispatch(fetchPayments());
    dispatch(fetchChildren({}));
  }, [dispatch]);

  const handlePayInvoice = (invoiceId: string) => {
    router.push(`/(parent)/payment/${invoiceId}`);
  };

  const [isChangingLanguage, setIsChangingLanguage] = useState(false);

  // Toggle language
  const toggleLanguage = async () => {
    if (isChangingLanguage) return;

    setIsChangingLanguage(true);
    try {
      const newLang = i18n.language === "ar" ? "en" : "ar";
      await changeLanguage(newLang);
    } catch (error) {
      console.error("Error toggling language:", error);
    } finally {
      setIsChangingLanguage(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f9fafb" }}>
      <ScrollView
        style={{ flex: 1, paddingHorizontal: padding.horizontal }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              dispatch(fetchInvoices());
              dispatch(fetchPayments());
            }}
          />
        }
      >
        {/* {error && (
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
        )} */}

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
          {/* <View style={[{ position: 'absolute', top: isSmallScreen ? 40 : 48, zIndex: 10 }, isRTL ? { left: padding.horizontal } : { right: padding.horizontal }]}>
            <TouchableOpacity
              onPress={toggleLanguage}
              disabled={isChangingLanguage}
              style={{ 
                backgroundColor: '#fff', 
                borderWidth: 2, 
                borderColor: '#326be4', 
                paddingHorizontal: isSmallScreen ? 24 : 32, 
                paddingVertical: isSmallScreen ? 8 : 10, 
                borderRadius: 20,
                shadowColor: '#000',
                shadowOpacity: 0.1,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 2 },
                elevation: 2,
                opacity: isChangingLanguage ? 0.5 : 1
              }}
            >
              {isChangingLanguage ? (
                <ActivityIndicator color="#032670" size="small" />
              ) : (
                <Text style={{ fontSize: fontSize.base, fontWeight: '600', color: '#032670' }}>
                  {i18n.language === "ar" ? "EN" : "عربي"}
                </Text>
              )}
            </TouchableOpacity>
          </View> */}

          <View
            style={[
              { alignItems: "center", marginBottom: isSmallScreen ? 12 : 16 },
              dirRow,
            ]}
          >
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: isSmallScreen ? 36 : 40,
                height: isSmallScreen ? 36 : 40,
                borderRadius: 20,
                borderWidth: 2,
                borderColor: "#3b82f6",
                alignItems: "center",
                justifyContent: "center",
                marginRight: isRTL ? 4 : 60,
                marginLeft: isRTL ? 60 : 4,
              }}
            >
              <Ionicons
                name={isRTL ? "chevron-forward" : "chevron-back"}
                size={iconSize.md}
                color="#2563EB"
              />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  {
                    fontSize: fontSize["2xl"],
                    fontWeight: "bold",
                    color: "#111827",
                  },
                  alignText,
                ]}
              >
                {t("parent.payments.title")}
              </Text>
            </View>
          </View>

          {isLoading && invoices.length === 0 ? (
            <View
              style={{
                paddingVertical: isSmallScreen ? 60 : 80,
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="large" color="#2563EB" />
            </View>
          ) : invoices.length === 0 ? (
            <View
              style={{
                paddingVertical: isSmallScreen ? 60 : 80,
                alignItems: "center",
              }}
            >
              <Ionicons
                name="card-outline"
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
                {t("parent.payments.noInvoices")}
              </Text>
            </View>
          ) : (
            invoices.map((invoice) => (
              <View
                key={invoice.id}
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
                      marginBottom: isSmallScreen ? 12 : 16,
                    },
                    dirRow,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        {
                          fontSize: fontSize.base,
                          fontWeight: "bold",
                          color: "#111827",
                          marginBottom: 4,
                        },
                        alignText,
                      ]}
                    >
                      {invoice.invoiceNumber}
                    </Text>
                    {getChildName(invoice.client_id) && (
                      <Text style={[{ fontSize: fontSize.lg, color: "#2563EB", fontWeight: "600", marginBottom: 2 }, alignText]}>
                        {getChildName(invoice.client_id)}
                      </Text>
                    )}
                    <Text style={[{ fontSize: fontSize.sm, color: "#6b7280" }, alignText]}>
                      {new Date(invoice.issuedAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <View
                    style={{
                      paddingHorizontal: isSmallScreen ? 10 : 12,
                      paddingVertical: 4,
                      borderRadius: 12,
                      backgroundColor:
                        invoice.status === "paid"
                          ? "#dcfce7"
                          : invoice.status === "issued" ||
                              invoice.status === "partially_paid"
                            ? "#fef3c7"
                            : "#fef2f2",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: fontSize.xs,
                        fontWeight: "600",
                        color:
                          invoice.status === "paid"
                            ? "#15803d"
                            : invoice.status === "issued" ||
                                invoice.status === "partially_paid"
                              ? "#a16207"
                              : "#b91c1c",
                      }}
                    >
                      {invoice.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Items */}
                <View style={{ marginBottom: isSmallScreen ? 12 : 16 }}>
                  {invoice.items.map((item, index) => (
                    <View
                      key={index}
                      style={[
                        { justifyContent: "space-between", paddingVertical: 8 },
                        dirRow,
                      ]}
                    >
                      <Text
                        style={[
                          { fontSize: fontSize.sm, color: "#374151", flex: 1 },
                          alignText,
                        ]}
                      >
                        {item.description}
                      </Text>
                      <Text
                        style={{
                          fontSize: fontSize.sm,
                          fontWeight: "600",
                          color: "#111827",
                        }}
                      >
                        {item.total} {invoice.currency}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Totals */}
                <View
                  style={{
                    borderTopWidth: 1,
                    borderTopColor: "#e5e7eb",
                    paddingTop: isSmallScreen ? 10 : 12,
                    gap: 8,
                  }}
                >
                  <View style={[{ justifyContent: "space-between" }, dirRow]}>
                    <Text style={{ fontSize: fontSize.sm, color: "#4b5563" }}>
                      {t("common.subtotal")}
                    </Text>
                    <Text style={{ fontSize: fontSize.sm, color: "#111827" }}>
                      {invoice.subtotal} {invoice.currency}
                    </Text>
                  </View>
                  <View style={[{ justifyContent: "space-between" }, dirRow]}>
                    <Text style={{ fontSize: fontSize.sm, color: "#4b5563" }}>
                      {t("common.tax")}
                    </Text>
                    <Text style={{ fontSize: fontSize.sm, color: "#111827" }}>
                      {invoice.tax} {invoice.currency}
                    </Text>
                  </View>
                  {invoice.discount > 0 && (
                    <View style={[{ justifyContent: "space-between" }, dirRow]}>
                      <Text style={{ fontSize: fontSize.sm, color: "#4b5563" }}>
                        {t("common.discount")}
                      </Text>
                      <Text style={{ fontSize: fontSize.sm, color: "#16a34a" }}>
                        -{invoice.discount} {invoice.currency}
                      </Text>
                    </View>
                  )}
                  <View
                    style={[
                      {
                        justifyContent: "space-between",
                        borderTopWidth: 1,
                        borderTopColor: "#e5e7eb",
                        paddingTop: 8,
                        marginTop: 4,
                      },
                      dirRow,
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: fontSize.base,
                        fontWeight: "bold",
                        color: "#111827",
                      }}
                    >
                      {t("common.total")}
                    </Text>
                    <Text
                      style={{
                        fontSize: fontSize.base,
                        fontWeight: "bold",
                        color: "#111827",
                      }}
                    >
                      {invoice.total} {invoice.currency}
                    </Text>
                  </View>
                </View>

                {/* Due Date */}
                <View
                  style={[
                    {
                      alignItems: "center",
                      marginTop: isSmallScreen ? 10 : 12,
                    },
                    dirRow,
                  ]}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={iconSize.sm}
                    color="#6B7280"
                  />
                  <Text
                    style={[
                      { fontSize: fontSize.sm, color: "#4b5563" },
                      marginStart,
                    ]}
                  >
                    {t("parent.payments.due")}:{" "}
                    {new Date(invoice.dueDate).toLocaleDateString()}
                  </Text>
                </View>

                {/* Payment Button */}
                {(invoice.status === "issued" ||
                  invoice.status === "partially_paid" ||
                  invoice.status === "overdue") && (
                  <TouchableOpacity
                    style={{
                      backgroundColor: "#2563EB",
                      borderRadius: isSmallScreen ? 10 : 12,
                      paddingVertical: isSmallScreen ? 12 : 14,
                      marginTop: isSmallScreen ? 12 : 16,
                      alignItems: "center",
                    }}
                    onPress={() => handlePayInvoice(invoice.id)}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontWeight: "600",
                        fontSize: fontSize.base,
                      }}
                    >
                      {t("parent.payments.payNow")}
                    </Text>
                  </TouchableOpacity>
                )}

                {invoice.payment && (
                  <View
                    style={{
                      backgroundColor: "#f0fdf4",
                      borderRadius: 8,
                      padding: isSmallScreen ? 10 : 12,
                      marginTop: isSmallScreen ? 10 : 12,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: fontSize.xs,
                        fontWeight: "600",
                        color: "#15803d",
                        marginBottom: 4,
                      }}
                    >
                      {t("parent.payments.paidOn")}:
                    </Text>
                    <Text style={{ fontSize: fontSize.sm, color: "#16a34a" }}>
                      {invoice.payment.paidAt &&
                        new Date(invoice.payment.paidAt).toLocaleString()}{" "}
                      ({invoice.payment.paymentMethod})
                    </Text>
                  </View>
                )}
              </View>
            ))
          )}

          {/* Load More */}
          {hasMore && (
            <TouchableOpacity
              onPress={handleLoadMore}
              disabled={isLoadingMore}
              style={{
                marginTop: 8,
                marginBottom: 16,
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
