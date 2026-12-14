import { Ionicons } from "@expo/vector-icons";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { MediaTypeOptions } from "expo-image-picker";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { editProfile, selectUser } from "../../store/slices/authSlice";

interface EditProfileCardProps {
  visible: boolean;
  onClose: () => void;
}

export function EditProfileCard({ visible, onClose }: EditProfileCardProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);

  const [nameEn, setNameEn] = useState(
    typeof user?.name === "object"
      ? (user?.name as any)?.en || ""
      : user?.name || "",
  );
  const [phone, setPhone] = useState(user?.phone || "");
  const [isLoading, setIsLoading] = useState(false);
  const [localImageUri, setLocalImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  const handleUploadProfilePicture = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.4,
      });

      if (!result.canceled && result.assets[0]) {
        const originalUri = result.assets[0].uri;

        // First pass: resize to 128px width, compress 0.3
        let processed = await manipulateAsync(
          originalUri,
          [{ resize: { width: 128 } }],
          { compress: 0.3, format: SaveFormat.JPEG, base64: true },
        );

        // If still too large, second pass with stronger compression
        const base64Length = processed.base64?.length || 0;
        if (base64Length > 4800) {
          processed = await manipulateAsync(
            originalUri,
            [{ resize: { width: 128 } }],
            { compress: 0.15, format: SaveFormat.JPEG, base64: true },
          );
        }

        const finalBase64 = processed.base64 || null;
        const finalLength = finalBase64?.length || 0;

        if (!finalBase64 || finalLength > 5000) {
          Alert.alert(
            t("common.error"),
            t("profile.pictureUploadFailed") || "Image is too large to upload.",
          );
          setLocalImageUri(null);
          setImageBase64(null);
          return;
        }

        setLocalImageUri(processed.uri);
        setImageBase64(finalBase64);
      }
    } catch (error: any) {
      console.error("Image picker error:", error);
    }
  };

  const handleSave = async () => {
    if (!nameEn.trim()) {
      Alert.alert(t("common.error"), "Name is required");
      return;
    }

    setIsLoading(true);

    try {
      await dispatch(
        editProfile({
          nameEn: nameEn || undefined,
          nameAr: nameEn || undefined,
          phone: phone || undefined,
          image: imageBase64 || undefined,
        }),
      ).unwrap();

      Alert.alert(t("common.success"), "Profile updated successfully!", [
        {
          text: t("common.done"),
          onPress: () => onClose(),
        },
      ]);
    } catch (error: any) {
      Alert.alert(t("common.error"), error.message || "Unknown error");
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
      <View className="flex-1 bg-black/40 justify-center items-center px-6">
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 24,
            width: "100%",
            maxWidth: 384,
            overflow: "hidden",
            shadowColor: "#000",
            shadowOpacity: 0.1,
            shadowRadius: 10,
            elevation: 5,
          }}
        >
          <KeyboardAwareScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            enableOnAndroid={true}
            extraScrollHeight={20}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View className="items-center pt-4 pb-4">
              <Text className="text-2xl font-bold text-gray-900 mb-6 mt-4">
                {t("profile.editDetails")}
              </Text>
            </View>

            {/* Avatar */}
            <View className="items-center pb-2 mb-4">
              <View style={{ position: "relative", width: 96, height: 96 }}>
                <View
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 48,
                    borderWidth: 3,
                    borderColor: "#2563EB",
                    overflow: "hidden",
                    backgroundColor: "#2563EB",
                  }}
                >
                  {localImageUri || user?.profileImage ? (
                    <Image
                      source={{ uri: localImageUri || user?.profileImage }}
                      style={{ width: "100%", height: "100%" }}
                    />
                  ) : (
                    <View
                      style={{
                        flex: 1,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 40,
                          color: "white",
                          fontWeight: "bold",
                        }}
                      >
                        {nameEn?.charAt(0)?.toUpperCase() || "M"}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Edit icon */}
                <TouchableOpacity
                  style={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    backgroundColor: "#2563EB",
                    borderRadius: 20,
                    width: 30,
                    height: 30,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 2,
                    borderColor: "white",
                  }}
                  onPress={handleUploadProfilePicture}
                >
                  <Ionicons name="create-outline" size={16} color="white" />
                </TouchableOpacity>
              </View>

              <Text className="text-sm text-gray-500 mt-3 mb-5">
                {user?.email}
              </Text>
            </View>

            {/* Form */}
            <View className="px-6 pb-8">
              {/* Name EN Input */}
              <View className="mb-4">
                <View className="flex-row items-center bg-white border border-blue-600 rounded-2xl px-4 py-4">
                  <Ionicons name="person-outline" size={20} color="#374151" />
                  <TextInput
                    className="flex-1 ml-3 text-base text-gray-900"
                    placeholder={t("profile.nameEn") || "Name (English)"}
                    value={nameEn}
                    onChangeText={setNameEn}
                    editable={!isLoading}
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Phone Input */}
              {/* <View className="mb-6">
                <View className="flex-row items-center bg-white border border-blue-600 rounded-2xl px-4 py-4">
                  <Ionicons name="call-outline" size={20} color="#374151" />
                  <TextInput
                    className="flex-1 ml-3 text-base text-gray-900"
                    placeholder={t('profile.phone') || 'Phone No.'}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    editable={!isLoading}
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View> */}

              {/* Phone Input */}
              <View className="mb-6">
                <View className="flex-row items-center bg-white border border-blue-600 rounded-2xl px-4 py-4">
                  <Ionicons name="call-outline" size={20} color="#374151" />
                  <TextInput
                    className="flex-1 ml-3 text-base text-gray-900"
                    placeholder={t("profile.phone") || "Phone No."}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    editable={false}
                    disableFullscreenUI={true}
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Update Button */}
              <TouchableOpacity
                style={{
                  backgroundColor:
                    isLoading || !nameEn.trim() ? "#9CA3AF" : "#2563EB",
                  borderRadius: 16,
                  paddingVertical: 16,
                  alignItems: "center",
                  marginBottom: 16,
                }}
                onPress={handleSave}
                disabled={isLoading || !nameEn.trim()}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text
                    style={{ color: "white", fontWeight: "bold", fontSize: 16 }}
                  >
                    {t("common.save") || "Update"}
                  </Text>
                )}
              </TouchableOpacity>

              {/* Back */}
              <TouchableOpacity
                onPress={onClose}
                className="items-center py-4 mb-4"
              >
                <Text
                  style={{
                    color: "#2563EB",
                    fontSize: 15,
                    textDecorationLine: "underline",
                  }}
                >
                  {t("common.back") || "Back"}
                </Text>
              </TouchableOpacity>

              {/* Delete Account */}
              {/* <TouchableOpacity
                className="items-center py-3 mt-1"
                onPress={() => {
                  Alert.alert(
                    'Warning',
                    'Are you sure you want to delete your account?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => {} },
                    ]
                  );
                }}
              >
                <Text style={{ color: '#2563EB', fontSize: 15, textDecorationLine: 'underline' }}>
                  {t('profile.deleteAccount') || 'Delete Account'}
                </Text>
              </TouchableOpacity> */}
            </View>
          </KeyboardAwareScrollView>
        </View>
      </View>
    </Modal>
  );
}
