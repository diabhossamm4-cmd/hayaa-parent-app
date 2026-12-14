import { Feather, Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { selectAuthLoading, updatePassword } from "../../store/slices/authSlice";

interface ChangePasswordCardProps {
  visible: boolean;
  onClose: () => void;
}

export function ChangePasswordCard({
  visible,
  onClose,
}: ChangePasswordCardProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  // States
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Selectors
  const authLoading = useAppSelector(selectAuthLoading);

  // Validation
  const validatePasswords = (): boolean => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert(t("common.error"), "Please fill all fields");
      return false;
    }

    if (newPassword.length < 8) {
      Alert.alert(t("common.error"), t("profile.weakPassword"));
      return false;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert(t("common.error"), t("profile.passwordMismatch"));
      return false;
    }

    return true;
  };

  // Handle change password - Real API call
  const handleChangePassword = async () => {
    if (!validatePasswords()) return;

    setIsLoading(true);

    try {
      await dispatch(updatePassword({ 
        currentPassword: oldPassword, 
        newPassword: newPassword 
      })).unwrap();

      Alert.alert(t("common.success"), t("profile.passwordUpdated"), [
        {
          text: t("common.done"),
          onPress: () => {
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
            onClose();
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        t("common.error"),
        error?.message || t("profile.passwordUpdateFailed")
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* ✅ Blurred Background - Overlay باهت */}
      <View className="flex-1 bg-black/40 justify-center items-center px-6">
        {/* ✅ Gray Card - Card رمادي */}
        <View style={{ backgroundColor: 'white', borderRadius: 24, width: '100%', maxWidth: 384, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 }}>
          <KeyboardAwareScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            enableOnAndroid={true}
            extraScrollHeight={20}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header - Title */}
            <View className="items-center py-6 pb-6">
              <Text className="text-xl font-bold text-gray-900 mb-3 mt-4">
                {t("profile.changePassword")}
              </Text>
            </View>

            {/* User Avatar Section
            <View className="items-center pb-6">
              <View className="w-24 h-24 rounded-full border-4 border-blue-500 overflow-hidden bg-blue-500 items-center justify-center">
                <Text className="text-4xl text-white font-bold">
                  {user?.name?.charAt(0) || 'M'}
                </Text>
              </View>
              <Text className="text-sm text-gray-600 mt-3">
                {user?.email || 'user@example.com'}
              </Text>
            </View> */}

            {/* Form Container */}
            <View className="px-6 pb-8">
              {/* Old Password Input */}
              <View className="mb-4">
                {/* <Text className="text-sm font-bold text-gray-700 mb-2">
                  {t("profile.oldPassword")}
                </Text> */}
                <View className="flex-row items-center bg-white border-2 border-gray-300 rounded-2xl px-4 py-3">
                  <Feather
                    name="key"
                    className="mr-2"
                    size={20}
                    color="#000000"
                  />
                  <TextInput
                    value={oldPassword}
                    onChangeText={setOldPassword}
                    placeholder="Enter current password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showOldPassword}
                    className="flex-1 text-base text-gray-900"
                    editable={!isLoading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowOldPassword(!showOldPassword)}
                  >
                    <Ionicons
                      name={showOldPassword ? "eye-outline" : "eye-off-outline"}
                      size={20}
                      color="#6B7280"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* New Password Input */}
              <View className="mb-4">
                {/* <Text className="text-sm font-bold text-gray-700 mb-2">
                  🔒 {t("auth.newPassword")}
                </Text> */}
                <View className="flex-row items-center bg-white border-2 border-gray-300 rounded-2xl px-4 py-3">
                  <Feather
                    name="key"
                    className="mr-2"
                    size={20}
                    color="#000000"
                  />
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Enter new password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showNewPassword}
                    className="flex-1 text-base text-gray-900"
                    editable={!isLoading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewPassword(!showNewPassword)}
                  >
                    <Ionicons
                      name={showNewPassword ? "eye-outline" : "eye-off-outline"}
                      size={20}
                      color="#6B7280"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm Password Input */}
              <View className="mb-6">
                {/* <Text className="text-sm font-bold text-gray-700 mb-2">
                  ✅ {t("auth.confirmPassword")}
                </Text> */}
                <View className="flex-row items-center bg-white border-2 border-gray-300 rounded-2xl px-4 py-3">
                  <Feather
                    name="key"
                    className="mr-2"
                    size={20}
                    color="#000000"
                  />
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm new password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showConfirmPassword}
                    className="flex-1 text-base text-gray-900"
                    editable={!isLoading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    <Ionicons
                      name={
                        showConfirmPassword ? "eye-outline" : "eye-off-outline"
                      }
                      size={20}
                      color="#6B7280"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Update Button */}
              <TouchableOpacity
                className={`${
                  isLoading || authLoading ? "bg-gray-400" : "bg-blue-600"
                } rounded-2xl py-4 items-center mb-4`}
                onPress={handleChangePassword}
                disabled={isLoading || authLoading}
              >
                {isLoading || authLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-bold text-base">
                    {t("common.save") || "Update Password"}
                  </Text>
                )}
              </TouchableOpacity>

              {/* Back Button */}
              <TouchableOpacity onPress={onClose} className="items-center py-4 mb-4">
                <Text className="text-blue-600 font-medium text-base">
                  {t("common.back") || "Back"}
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardAwareScrollView>
        </View>
      </View>
    </Modal>
  );
}
