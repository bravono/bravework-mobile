import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { User, Phone, Building, X, LogOut } from "lucide-react-native";
import { UserProfile } from "../../../types/dashboard";

interface EditProfileModalProps {
  visible: boolean;
  profile: UserProfile | null;
  onClose: () => void;
  onSave: (updatedData: Partial<UserProfile>) => Promise<void>;
  onSignOut?: () => void;
}

export default function EditProfileModal({
  visible,
  profile,
  onClose,
  onSave,
  onSignOut,
}: EditProfileModalProps) {
  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>("");
  const [bio, setBio] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || "");
      setPhone(profile.phone || "");
      setCompanyName(profile.companyName || "");
      setBio(profile.bio || "");
    }
  }, [profile, visible]);

  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert("Validation Error", "Full Name is required.");
      return;
    }

    setLoading(true);
    try {
      await onSave({
        fullName: fullName.trim(),
        phone: phone.trim(),
        companyName: companyName.trim(),
        bio: bio.trim(),
      });
      Alert.alert("Success", "Profile updated successfully.");
      onClose();
    } catch (error: any) {
      Alert.alert("Update Error", error.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={22} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={styles.inputWrapper}>
                <User color={colors.neutral.gray500} size={18} />
                <TextInput
                  style={styles.textInput}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Enter full name"
                  placeholderTextColor={colors.neutral.gray500}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={styles.inputWrapper}>
                <Phone color={colors.neutral.gray500} size={18} />
                <TextInput
                  style={styles.textInput}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="e.g. +234 800 000 0000"
                  placeholderTextColor={colors.neutral.gray500}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Company Name</Text>
              <View style={styles.inputWrapper}>
                <Building color={colors.neutral.gray500} size={18} />
                <TextInput
                  style={styles.textInput}
                  value={companyName}
                  onChangeText={setCompanyName}
                  placeholder="e.g. Acme Studios"
                  placeholderTextColor={colors.neutral.gray500}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Bio / Professional Summary</Text>
              <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell clients and collaborators about your background..."
                  placeholderTextColor={colors.neutral.gray500}
                  multiline
                  numberOfLines={4}
                />
              </View>
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color={colors.neutral.white} size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>

            {onSignOut && (
              <TouchableOpacity
                style={styles.signOutButton}
                onPress={() => {
                  onClose();
                  onSignOut();
                }}
                disabled={loading}
                activeOpacity={0.8}
                accessibilityLabel="Sign Out of Workspace"
                accessibilityRole="button"
                testID="profile-modal-signout-btn"
              >
                <LogOut color="#dc2626" size={16} />
                <Text style={styles.signOutButtonText}>Sign Out of Workspace</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  scrollBody: {
    paddingBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  textAreaWrapper: {
    alignItems: "flex-start",
    paddingVertical: 8,
  },
  textInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
  },
  cancelButtonText: {
    color: colors.neutral.gray900,
    fontWeight: "bold",
    fontSize: 14,
  },
  saveButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
  },
  saveButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },
  signOutButtonText: {
    color: "#dc2626",
    fontWeight: "bold",
    fontSize: 14,
  },
});
