/**
 * Invitations Screen
 * View and manage academy invitations
 */

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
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
  createInvitation,
  deleteInvitation,
  fetchInvitations,
  updateInvitation,
  selectInvitations,
  selectInvitationsError,
  selectInvitationsLoading,
  selectInvitationsSubmitting,
  selectPendingInvitations,
  type Invitation,
} from "../../src/store/slices/invitationsSlice";

const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  pending:   { bg: '#fef3c7', text: '#a16207' },
  approved:  { bg: '#dcfce7', text: '#15803d' },
  declined:  { bg: '#fef2f2', text: '#b91c1c' },
  completed: { bg: '#f3f4f6', text: '#4b5563' },
};

export default function InvitationsScreen() {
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

  const invitations = useAppSelector(selectInvitations);
  const pendingInvitations = useAppSelector(selectPendingInvitations);
  const isLoading = useAppSelector(selectInvitationsLoading);
  const isSubmitting = useAppSelector(selectInvitationsSubmitting);
  const error = useAppSelector(selectInvitationsError);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });

  const [editingInvitation, setEditingInvitation] = useState<Invitation | null>(null);
  const [editForm, setEditForm] = useState({ name: '', phone: '', email: '' });

  useEffect(() => {
    dispatch(fetchInvitations(1));
  }, [dispatch]);

  const handleDelete = (id: string) => {
    Alert.alert(
      t('parent.invitations.deleteTitle') || 'Delete Invitation',
      t('parent.invitations.deleteConfirm') || 'Are you sure you want to delete this invitation?',
      [
        { text: t('common.cancel') || 'Cancel', style: 'cancel' },
        {
          text: t('common.delete') || 'Delete',
          style: 'destructive',
          onPress: () => dispatch(deleteInvitation(id)),
        },
      ],
    );
  };

  const handleOpenEdit = (invitation: Invitation) => {
    setEditingInvitation(invitation);
    setEditForm({ name: invitation.name, phone: invitation.phone, email: invitation.email });
  };

  const handleUpdate = async () => {
    if (!editForm.name.trim() || !editForm.phone.trim() || !editForm.email.trim()) {
      Alert.alert(t('common.error') || 'Error', t('parent.invitations.fillAllFields') || 'Please fill in all fields');
      return;
    }
    try {
      await dispatch(updateInvitation({ id: editingInvitation!.id, data: editForm })).unwrap();
      setEditingInvitation(null);
    } catch (e: any) {
      Alert.alert(t('common.error') || 'Error', e?.message || 'Failed to update invitation');
    }
  };

  const handleCreate = async () => {
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
      Alert.alert(
        t('common.error') || 'Error',
        t('parent.invitations.fillAllFields') || 'Please fill in all fields',
      );
      return;
    }
    try {
      await dispatch(createInvitation({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      })).unwrap();
      setShowCreateModal(false);
      setForm({ name: '', phone: '', email: '' });
    } catch (e: any) {
      Alert.alert(t('common.error') || 'Error', e?.message || 'Failed to create invitation');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f9fafb" }}>
      <KeyboardAwareScrollView
        style={{ flex: 1, paddingHorizontal: padding.horizontal }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: isSmallScreen ? 28 : 36,
        }}
        enableOnAndroid={true}
        extraScrollHeight={30}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => dispatch(fetchInvitations(1))}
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
          {/* Header */}
          <View
            style={[
              { alignItems: "center", justifyContent: "space-between", marginBottom: isSmallScreen ? 20 : 24 },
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
              {t("parent.invitations.title") || "Invitations"}
            </Text>
            <TouchableOpacity
              onPress={() => setShowCreateModal(true)}
              style={{
                width: isSmallScreen ? 36 : 40,
                height: isSmallScreen ? 36 : 40,
                borderRadius: isSmallScreen ? 18 : 20,
                backgroundColor: "#2563EB",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Ionicons name="add" size={iconSize.md} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Pending Count Banner */}
          {pendingInvitations.length > 0 && (
            <View
              style={{
                backgroundColor: "#eff6ff",
                borderRadius: isSmallScreen ? 10 : 12,
                padding: isSmallScreen ? 12 : 16,
                marginBottom: isSmallScreen ? 12 : 16,
              }}
            >
              <Text
                style={[
                  {
                    fontSize: fontSize.sm,
                    fontWeight: "600",
                    color: "#1e3a8a",
                  },
                  alignText,
                ]}
              >
                {pendingInvitations.length}{" "}
                {t("parent.invitations.pending") || "pending invitations"}
              </Text>
            </View>
          )}

          {isLoading && invitations.length === 0 ? (
            <View style={{ paddingVertical: isSmallScreen ? 60 : 80, alignItems: "center" }}>
              <ActivityIndicator size="large" color="#2563EB" />
            </View>
          ) : invitations.length === 0 ? (
            <View style={{ paddingVertical: isSmallScreen ? 60 : 80, alignItems: "center" }}>
              <Ionicons name="mail-outline" size={iconSize.xl} color="#D1D5DB" />
              <Text
                style={{
                  color: "#6b7280",
                  textAlign: "center",
                  marginTop: isSmallScreen ? 12 : 16,
                  fontSize: fontSize.base,
                }}
              >
                {t("parent.invitations.noInvitations") || "No invitations"}
              </Text>
            </View>
          ) : (
            invitations.map((invitation) => {
              const statusStyle = STATUS_CONFIG[invitation.status] ?? STATUS_CONFIG.completed;
              return (
                <View
                  key={invitation.id}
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
                  {/* Card header: icon + name + status badge */}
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
                    <View style={[{ alignItems: "flex-start", flex: 1 }, dirRow]}>
                      <View
                        style={[
                          {
                            backgroundColor: "#dbeafe",
                            borderRadius: 20,
                            padding: isSmallScreen ? 10 : 12,
                          },
                          isRTL
                            ? { marginLeft: isSmallScreen ? 10 : 12 }
                            : { marginRight: isSmallScreen ? 10 : 12 },
                        ]}
                      >
                        <Ionicons name="person-outline" size={iconSize.lg} color="#2563EB" />
                      </View>
                      <Text
                        style={[
                          {
                            flex: 1,
                            fontSize: fontSize.lg,
                            fontWeight: "bold",
                            color: "#111827",
                            alignSelf: "center",
                          },
                          alignText,
                        ]}
                      >
                        {invitation.name}
                      </Text>
                    </View>
                    <View
                      style={{
                        paddingHorizontal: isSmallScreen ? 10 : 12,
                        paddingVertical: 4,
                        borderRadius: 12,
                        backgroundColor: statusStyle.bg,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: fontSize.xs,
                          fontWeight: "600",
                          color: statusStyle.text,
                        }}
                      >
                        {invitation.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  {/* Contact details */}
                  <View
                    style={{
                      backgroundColor: "#f9fafb",
                      borderRadius: 8,
                      padding: isSmallScreen ? 10 : 12,
                      marginBottom: isSmallScreen ? 12 : 16,
                      gap: 8,
                    }}
                  >
                    <View style={[{ alignItems: "center" }, dirRow]}>
                      <Ionicons name="call-outline" size={iconSize.sm} color="#6B7280" />
                      <Text
                        style={[
                          { fontSize: fontSize.sm, color: "#374151" },
                          isRTL ? { marginRight: 8 } : { marginLeft: 8 },
                        ]}
                      >
                        {invitation.phone}
                      </Text>
                    </View>
                    <View style={[{ alignItems: "center" }, dirRow]}>
                      <Ionicons name="mail-outline" size={iconSize.sm} color="#6B7280" />
                      <Text
                        style={[
                          { fontSize: fontSize.sm, color: "#374151" },
                          isRTL ? { marginRight: 8 } : { marginLeft: 8 },
                        ]}
                      >
                        {invitation.email}
                      </Text>
                    </View>
                    <View style={[{ alignItems: "center" }, dirRow]}>
                      <Ionicons name="calendar-outline" size={iconSize.sm} color="#6B7280" />
                      <Text
                        style={[
                          { fontSize: fontSize.sm, color: "#374151" },
                          isRTL ? { marginRight: 8 } : { marginLeft: 8 },
                        ]}
                      >
                        {t('parent.invitations.sentOn') || 'Sent on'}{' '}
                        {new Date(invitation.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>

                  {/* Edit + Delete buttons for pending only */}
                  {invitation.status === "pending" && (
                    <View style={[{ gap: 8 }, dirRow]}>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          backgroundColor: "#eff6ff",
                          borderRadius: isSmallScreen ? 10 : 12,
                          paddingVertical: isSmallScreen ? 10 : 12,
                          alignItems: "center",
                        }}
                        onPress={() => handleOpenEdit(invitation)}
                        disabled={isSubmitting}
                      >
                        <Text style={{ color: "#2563EB", fontWeight: "600", fontSize: fontSize.base }}>
                          {t("common.edit") || "Edit"}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={{
                          flex: 1,
                          backgroundColor: "#fef2f2",
                          borderRadius: isSmallScreen ? 10 : 12,
                          paddingVertical: isSmallScreen ? 10 : 12,
                          alignItems: "center",
                        }}
                        onPress={() => handleDelete(invitation.id)}
                        disabled={isSubmitting}
                      >
                        <Text style={{ color: "#dc2626", fontWeight: "600", fontSize: fontSize.base }}>
                          {t("common.delete") || "Delete"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      </KeyboardAwareScrollView>

      {/* New Invitation Modal */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <KeyboardAwareScrollView
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
          contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end" }}
          enableOnAndroid={true}
          extraScrollHeight={20}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              backgroundColor: "#fff",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: isSmallScreen ? 20 : 24,
            }}
          >
            {/* Modal header */}
            <View
              style={[
                { justifyContent: "space-between", alignItems: "center", marginBottom: isSmallScreen ? 20 : 24 },
                dirRow,
              ]}
            >
              <Text style={{ fontSize: fontSize.xl, fontWeight: "bold", color: "#111827" }}>
                {t("parent.invitations.newInvitation") || "New Invitation"}
              </Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={iconSize.md} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Name */}
            <Text style={[{ fontSize: fontSize.sm, fontWeight: "600", color: "#374151", marginBottom: 6 }, alignText]}>
              {t("parent.invitations.name") || "Name"}
            </Text>
            <TextInput
              value={form.name}
              onChangeText={(v) => setForm((p) => ({ ...p, name: v }))}
              placeholder={t("parent.invitations.namePlaceholder") || "Your full name"}
              style={{
                borderWidth: 1,
                borderColor: "#D1D5DB",
                borderRadius: isSmallScreen ? 10 : 12,
                padding: isSmallScreen ? 12 : 14,
                fontSize: fontSize.base,
                color: "#111827",
                marginBottom: isSmallScreen ? 14 : 16,
                textAlign: isRTL ? "right" : "left",
              }}
            />

            {/* Phone */}
            <Text style={[{ fontSize: fontSize.sm, fontWeight: "600", color: "#374151", marginBottom: 6 }, alignText]}>
              {t("parent.invitations.phone") || "Phone"}
            </Text>
            <TextInput
              value={form.phone}
              onChangeText={(v) => setForm((p) => ({ ...p, phone: v }))}
              placeholder={t("parent.invitations.phonePlaceholder") || "Your phone number"}
              keyboardType="phone-pad"
              autoCapitalize="none"
              style={{
                borderWidth: 1,
                borderColor: "#D1D5DB",
                borderRadius: isSmallScreen ? 10 : 12,
                padding: isSmallScreen ? 12 : 14,
                fontSize: fontSize.base,
                color: "#111827",
                marginBottom: isSmallScreen ? 14 : 16,
                textAlign: isRTL ? "right" : "left",
              }}
            />

            {/* Email */}
            <Text style={[{ fontSize: fontSize.sm, fontWeight: "600", color: "#374151", marginBottom: 6 }, alignText]}>
              {t("parent.invitations.email") || "Email"}
            </Text>
            <TextInput
              value={form.email}
              onChangeText={(v) => setForm((p) => ({ ...p, email: v }))}
              placeholder={t("parent.invitations.emailPlaceholder") || "Your email address"}
              keyboardType="email-address"
              autoCapitalize="none"
              style={{
                borderWidth: 1,
                borderColor: "#D1D5DB",
                borderRadius: isSmallScreen ? 10 : 12,
                padding: isSmallScreen ? 12 : 14,
                fontSize: fontSize.base,
                color: "#111827",
                marginBottom: isSmallScreen ? 20 : 24,
                textAlign: isRTL ? "right" : "left",
              }}
            />

            {/* Submit */}
            <TouchableOpacity
              style={{
                backgroundColor: "#2563EB",
                borderRadius: isSmallScreen ? 10 : 12,
                paddingVertical: isSmallScreen ? 12 : 14,
                alignItems: "center",
              }}
              onPress={handleCreate}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ color: "#fff", fontWeight: "600", fontSize: fontSize.base }}>
                  {t("parent.invitations.sendInvitation") || "Send Invitation"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </Modal>
      {/* Edit Invitation Modal */}
      <Modal
        visible={!!editingInvitation}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingInvitation(null)}
      >
        <KeyboardAwareScrollView
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
          contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end" }}
          enableOnAndroid={true}
          extraScrollHeight={20}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              backgroundColor: "#fff",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: isSmallScreen ? 20 : 24,
            }}
          >
            <View style={[{ justifyContent: "space-between", alignItems: "center", marginBottom: isSmallScreen ? 20 : 24 }, dirRow]}>
              <Text style={{ fontSize: fontSize.xl, fontWeight: "bold", color: "#111827" }}>
                {t("parent.invitations.editInvitation") || "Edit Invitation"}
              </Text>
              <TouchableOpacity onPress={() => setEditingInvitation(null)}>
                <Ionicons name="close" size={iconSize.md} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={[{ fontSize: fontSize.sm, fontWeight: "600", color: "#374151", marginBottom: 6 }, alignText]}>
              {t("parent.invitations.name") || "Name"}
            </Text>
            <TextInput
              value={editForm.name}
              onChangeText={(v) => setEditForm((p) => ({ ...p, name: v }))}
              style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: isSmallScreen ? 10 : 12, padding: isSmallScreen ? 12 : 14, fontSize: fontSize.base, color: "#111827", marginBottom: isSmallScreen ? 14 : 16, textAlign: isRTL ? "right" : "left" }}
            />

            <Text style={[{ fontSize: fontSize.sm, fontWeight: "600", color: "#374151", marginBottom: 6 }, alignText]}>
              {t("parent.invitations.phone") || "Phone"}
            </Text>
            <TextInput
              value={editForm.phone}
              onChangeText={(v) => setEditForm((p) => ({ ...p, phone: v }))}
              keyboardType="phone-pad"
              style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: isSmallScreen ? 10 : 12, padding: isSmallScreen ? 12 : 14, fontSize: fontSize.base, color: "#111827", marginBottom: isSmallScreen ? 14 : 16, textAlign: isRTL ? "right" : "left" }}
            />

            <Text style={[{ fontSize: fontSize.sm, fontWeight: "600", color: "#374151", marginBottom: 6 }, alignText]}>
              {t("parent.invitations.email") || "Email"}
            </Text>
            <TextInput
              value={editForm.email}
              onChangeText={(v) => setEditForm((p) => ({ ...p, email: v }))}
              keyboardType="email-address"
              autoCapitalize="none"
              style={{ borderWidth: 1, borderColor: "#D1D5DB", borderRadius: isSmallScreen ? 10 : 12, padding: isSmallScreen ? 12 : 14, fontSize: fontSize.base, color: "#111827", marginBottom: isSmallScreen ? 20 : 24, textAlign: isRTL ? "right" : "left" }}
            />

            <TouchableOpacity
              style={{ backgroundColor: "#2563EB", borderRadius: isSmallScreen ? 10 : 12, paddingVertical: isSmallScreen ? 12 : 14, alignItems: "center" }}
              onPress={handleUpdate}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ color: "#fff", fontWeight: "600", fontSize: fontSize.base }}>
                  {t("common.save") || "Save"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </Modal>
    </SafeAreaView>
  );
}
