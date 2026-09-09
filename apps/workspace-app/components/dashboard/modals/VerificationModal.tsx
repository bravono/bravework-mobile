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
import {
  ShieldCheck,
  FileText,
  Camera,
  CheckCircle,
  X,
  AlertCircle,
  Trash2,
  Image as ImageIcon,
  Check,
} from "lucide-react-native";
import {
  ID_TYPES,
  VerificationDocument,
  validateVerificationPayload,
  createVerificationFormData,
  generateSimulatedDocument,
  formatDocumentSize,
} from "../../../utils/verificationData";

interface VerificationModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => Promise<void>;
}

export default function VerificationModal({
  visible,
  onClose,
  onSubmit,
}: VerificationModalProps) {
  const [selectedIdType, setSelectedIdType] = useState<string>("nin");
  const [idFrontDoc, setIdFrontDoc] = useState<VerificationDocument | null>(null);
  const [idBackDoc, setIdBackDoc] = useState<VerificationDocument | null>(null);
  const [selfieDoc, setSelfieDoc] = useState<VerificationDocument | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const selectedTypeObj = ID_TYPES.find((t) => t.id === selectedIdType) || ID_TYPES[0];

  const handleAttachDocument = (category: "front" | "back" | "selfie") => {
    const doc = generateSimulatedDocument(category, selectedIdType);
    if (category === "front") setIdFrontDoc(doc);
    if (category === "back") setIdBackDoc(doc);
    if (category === "selfie") setSelfieDoc(doc);
  };

  const handleRemoveDocument = (category: "front" | "back" | "selfie") => {
    if (category === "front") setIdFrontDoc(null);
    if (category === "back") setIdBackDoc(null);
    if (category === "selfie") setSelfieDoc(null);
  };

  const handleSubmit = async () => {
    const payload = {
      idType: selectedIdType,
      idCardFront: idFrontDoc,
      idCardBack: idBackDoc,
      selfieWithId: selfieDoc,
    };

    const validation = validateVerificationPayload(payload);
    if (!validation.isValid) {
      Alert.alert("Validation Error", validation.errorMessage || "Please provide all required documents.");
      return;
    }

    setLoading(true);
    try {
      const formData = createVerificationFormData(payload);
      await onSubmit(formData);
      Alert.alert(
        "Verification Submitted",
        "Your identification documents have been received and are pending review (24-48 hours)."
      );
      // Reset state on successful submission
      setIdFrontDoc(null);
      setIdBackDoc(null);
      setSelfieDoc(null);
      onClose();
    } catch (error: any) {
      Alert.alert("Submission Error", error.message || "Failed to submit verification.");
    } finally {
      setLoading(false);
    }
  };

  const renderDocumentUploadCard = (
    label: string,
    category: "front" | "back" | "selfie",
    document: VerificationDocument | null,
    isRequired: boolean = true
  ) => {
    const isAttached = Boolean(document);

    return (
      <View style={styles.uploadCardContainer}>
        <View style={styles.uploadCardHeader}>
          <Text style={styles.uploadCardTitle}>
            {label} {isRequired && <Text style={styles.requiredStar}>*</Text>}
          </Text>
          {isAttached && (
            <TouchableOpacity
              onPress={() => handleRemoveDocument(category)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Trash2 color="#dc2626" size={16} />
            </TouchableOpacity>
          )}
        </View>

        {isAttached ? (
          <View style={styles.attachedCard}>
            <View style={styles.attachedIconBox}>
              <CheckCircle color="#16a34a" size={20} />
            </View>
            <View style={styles.attachedInfoCol}>
              <Text style={styles.attachedFileName} numberOfLines={1}>
                {document?.name}
              </Text>
              <Text style={styles.attachedFileSize}>
                {formatDocumentSize(document?.sizeBytes)} • {document?.type?.split("/")[1]?.toUpperCase() || "JPG"}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.replaceButton}
              onPress={() => handleAttachDocument(category)}
            >
              <Text style={styles.replaceButtonText}>Replace</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.dropzoneButton}
            onPress={() => handleAttachDocument(category)}
            activeOpacity={0.8}
          >
            <Camera color={colors.primary.DEFAULT} size={24} />
            <Text style={styles.dropzoneTitle}>Attach or Capture {label}</Text>
            <Text style={styles.dropzoneSubtitle}>
              JPG, PNG, or PDF up to 5MB
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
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
            {/* Info Banner */}
            <View style={styles.infoBanner}>
              <AlertCircle color={colors.secondary.DEFAULT} size={20} />
              <Text style={styles.infoText}>
                We require government-issued ID verification to ensure community trust and enable higher rental allowances.
              </Text>
            </View>

            {/* Step 1: Select ID Type */}
            <Text style={styles.sectionLabel}>1. Select ID Type</Text>
            <View style={styles.idTypesGrid}>
              {ID_TYPES.map((type) => {
                const isSelected = selectedIdType === type.id;
                return (
                  <TouchableOpacity
                    key={type.id}
                    style={[styles.idTypeButton, isSelected && styles.idTypeButtonActive]}
                    onPress={() => {
                      setSelectedIdType(type.id);
                      // Clear documents if switching between single and dual-sided
                      if (type.id !== selectedIdType) {
                        setIdFrontDoc(null);
                        setIdBackDoc(null);
                      }
                    }}
                  >
                    <FileText color={isSelected ? colors.primary.DEFAULT : colors.neutral.gray500} size={16} />
                    <View style={styles.idTypeCol}>
                      <Text style={[styles.idTypeText, isSelected && styles.idTypeTextActive]}>
                        {type.name}
                      </Text>
                      <Text style={styles.idTypeDesc} numberOfLines={1}>
                        {type.description}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Step 2: Upload Documents */}
            <Text style={styles.sectionLabel}>2. Document Attachments</Text>

            {/* ID Front */}
            {renderDocumentUploadCard("ID Front Photo", "front", idFrontDoc, true)}

            {/* ID Back */}
            {renderDocumentUploadCard(
              "ID Back Photo",
              "back",
              idBackDoc,
              selectedTypeObj.requiresBack
            )}

            {/* Selfie Holding ID */}
            {renderDocumentUploadCard("Selfie Holding ID", "selfie", selfieDoc, true)}

            {/* Verification Checklist Guidelines */}
            <View style={styles.guidelinesBox}>
              <Text style={styles.guidelinesTitle}>Document Checklist:</Text>
              <Text style={styles.guidelineItem}>• Document is valid, unexpired, and text is clearly readable.</Text>
              <Text style={styles.guidelineItem}>• All 4 edges and corners are fully visible with no flash glare.</Text>
              <Text style={styles.guidelineItem}>• Your face and ID details are both in focus for the selfie.</Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  (!idFrontDoc || !selfieDoc || (selectedTypeObj.requiresBack && !idBackDoc)) &&
                    styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={loading || !idFrontDoc || !selfieDoc || (selectedTypeObj.requiresBack && !idBackDoc)}
              >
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
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "92%",
    paddingTop: 18,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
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
    padding: 20,
    paddingBottom: 32,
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
    borderColor: "#bfdbfe",
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: "#1e40af",
    lineHeight: 17,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  idTypesGrid: {
    gap: 8,
    marginBottom: 18,
  },
  idTypeButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray200,
    backgroundColor: colors.neutral.white,
    gap: 12,
  },
  idTypeButtonActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: "#f0fdf4",
  },
  idTypeCol: {
    flex: 1,
  },
  idTypeText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.neutral.gray800,
  },
  idTypeTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  idTypeDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  uploadCardContainer: {
    marginBottom: 14,
  },
  uploadCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  uploadCardTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray800,
  },
  requiredStar: {
    color: "#dc2626",
  },
  dropzoneButton: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.neutral.gray300,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.neutral.gray50,
  },
  dropzoneTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    marginTop: 6,
  },
  dropzoneSubtitle: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  attachedCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f0fdf4",
    borderWidth: 1.5,
    borderColor: "#bbf7d0",
    gap: 10,
  },
  attachedIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#dcfce7",
    alignItems: "center",
    justifyContent: "center",
  },
  attachedInfoCol: {
    flex: 1,
  },
  attachedFileName: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#166534",
  },
  attachedFileSize: {
    fontSize: 11,
    color: "#15803d",
    marginTop: 2,
  },
  replaceButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.neutral.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  replaceButtonText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#166534",
  },
  guidelinesBox: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  guidelinesTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    marginBottom: 6,
  },
  guidelineItem: {
    fontSize: 11,
    color: colors.neutral.gray600,
    marginBottom: 3,
    lineHeight: 15,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  submitButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
