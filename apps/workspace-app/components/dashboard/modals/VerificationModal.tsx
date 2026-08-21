import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { ShieldCheck, FileText, Camera, CheckCircle, X, AlertCircle } from "lucide-react-native";

interface VerificationModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => Promise<void>;
}

const ID_TYPES = [
  { id: "nin", name: "National ID (NIN)" },
  { id: "voters_card", name: "Voter's Card" },
  { id: "drivers_license", name: "Driver's License" },
  { id: "intl_passport", name: "International Passport" },
];

export default function VerificationModal({
  visible,
  onClose,
  onSubmit,
}: VerificationModalProps) {
  const [selectedIdType, setSelectedIdType] = useState<string>("nin");
  const [idFrontUploaded, setIdFrontUploaded] = useState<boolean>(false);
  const [idBackUploaded, setIdBackUploaded] = useState<boolean>(false);
  const [selfieUploaded, setSelfieUploaded] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleSimulatedUpload = (type: "front" | "back" | "selfie") => {
    if (type === "front") setIdFrontUploaded(true);
    if (type === "back") setIdBackUploaded(true);
    if (type === "selfie") setSelfieUploaded(true);
  };

  const handleSubmit = async () => {
    if (!idFrontUploaded || !selfieUploaded) {
      Alert.alert("Missing Documents", "Please provide your ID Front photo and Selfie holding ID.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("idType", selectedIdType);
      // Append placeholder file payload suitable for React Native FormData
      formData.append("idCardFront", {
        uri: "file://simulated_id_front.jpg",
        type: "image/jpeg",
        name: "id_front.jpg",
      } as any);
      formData.append("selfieWithId", {
        uri: "file://simulated_selfie.jpg",
        type: "image/jpeg",
        name: "selfie.jpg",
      } as any);
      if (idBackUploaded) {
        formData.append("idCardBack", {
          uri: "file://simulated_id_back.jpg",
          type: "image/jpeg",
          name: "id_back.jpg",
        } as any);
      }

      await onSubmit(formData);
      Alert.alert(
        "Verification Submitted",
        "Your identification documents have been received and are pending review (24-48 hours)."
      );
      onClose();
    } catch (error: any) {
      Alert.alert("Submission Error", error.message || "Failed to submit verification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View style={styles.headerTitleRow}>
              <ShieldCheck color={colors.primary.DEFAULT} size={24} />
              <Text style={styles.modalTitle}>Identity Verification</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={22} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            <View style={styles.infoBanner}>
              <AlertCircle color={colors.secondary.DEFAULT} size={20} />
              <Text style={styles.infoText}>
                We require identity verification to protect our community and enable high-value rental bookings.
              </Text>
            </View>

            <Text style={styles.sectionLabel}>1. Select ID Type</Text>
            <View style={styles.idTypesGrid}>
              {ID_TYPES.map((type) => {
                const isSelected = selectedIdType === type.id;
                return (
                  <TouchableOpacity
                    key={type.id}
                    style={[styles.idTypeButton, isSelected && styles.idTypeButtonActive]}
                    onPress={() => setSelectedIdType(type.id)}
                  >
                    <FileText color={isSelected ? colors.primary.DEFAULT : colors.neutral.gray500} size={16} />
                    <Text style={[styles.idTypeText, isSelected && styles.idTypeTextActive]}>{type.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionLabel}>2. Upload ID Front</Text>
            <TouchableOpacity
              style={[styles.uploadBox, idFrontUploaded && styles.uploadBoxDone]}
              onPress={() => handleSimulatedUpload("front")}
            >
              {idFrontUploaded ? (
                <View style={styles.uploadedRow}>
                  <CheckCircle color={colors.status.success} size={20} />
                  <Text style={styles.uploadedText}>ID Front Photo Attached</Text>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Camera color={colors.neutral.gray500} size={22} />
                  <Text style={styles.uploadText}>Tap to select or capture ID Front</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.sectionLabel}>3. Upload ID Back (Optional)</Text>
            <TouchableOpacity
              style={[styles.uploadBox, idBackUploaded && styles.uploadBoxDone]}
              onPress={() => handleSimulatedUpload("back")}
            >
              {idBackUploaded ? (
                <View style={styles.uploadedRow}>
                  <CheckCircle color={colors.status.success} size={20} />
                  <Text style={styles.uploadedText}>ID Back Photo Attached</Text>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Camera color={colors.neutral.gray500} size={22} />
                  <Text style={styles.uploadText}>Tap to select or capture ID Back</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.sectionLabel}>4. Selfie Holding ID</Text>
            <TouchableOpacity
              style={[styles.uploadBox, selfieUploaded && styles.uploadBoxDone]}
              onPress={() => handleSimulatedUpload("selfie")}
            >
              {selfieUploaded ? (
                <View style={styles.uploadedRow}>
                  <CheckCircle color={colors.status.success} size={20} />
                  <Text style={styles.uploadedText}>Selfie Attached</Text>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Camera color={colors.neutral.gray500} size={22} />
                  <Text style={styles.uploadText}>Ensure face and document details are clear</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color={colors.neutral.white} size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Submit Verification</Text>
                )}
              </TouchableOpacity>
            </View>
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
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  scrollBody: {
    paddingBottom: 24,
  },
  infoBanner: {
    flexDirection: "row",
    backgroundColor: "#eff6ff",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#dbeafe",
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.secondary.DEFAULT,
    lineHeight: 18,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginTop: 12,
    marginBottom: 8,
  },
  idTypesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  idTypeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  idTypeButtonActive: {
    backgroundColor: "#ecfdf5",
    borderColor: colors.primary.DEFAULT,
  },
  idTypeText: {
    fontSize: 12,
    color: colors.neutral.gray900,
    fontWeight: "500",
  },
  idTypeTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.neutral.gray50,
  },
  uploadBoxDone: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: "#ecfdf5",
    borderStyle: "solid",
  },
  uploadPlaceholder: {
    alignItems: "center",
    gap: 6,
  },
  uploadText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    textAlign: "center",
  },
  uploadedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  uploadedText: {
    fontSize: 13,
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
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
  submitButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
  },
  submitButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
});
