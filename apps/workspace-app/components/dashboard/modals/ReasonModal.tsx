import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { AlertCircle, X } from "lucide-react-native";

interface ReasonModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  placeholder?: string;
  confirmText: string;
  isDestructive?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}

export default function ReasonModal({
  visible,
  title,
  subtitle,
  placeholder = "Please explain your reason here...",
  confirmText,
  isDestructive = true,
  onClose,
  onConfirm,
}: ReasonModalProps) {
  const [reason, setReason] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleConfirm = async () => {
    if (!reason.trim()) {
      Alert.alert("Reason Required", "Please provide a reason to proceed.");
      return;
    }

    setLoading(true);
    try {
      await onConfirm(reason.trim());
      setReason("");
      onClose();
    } catch (error: any) {
      Alert.alert("Action Failed", error.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.headerRow}>
            <View style={styles.titleWithIcon}>
              <AlertCircle color={isDestructive ? colors.status.danger : colors.secondary.DEFAULT} size={22} />
              <Text style={styles.titleText}>{title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={20} />
            </TouchableOpacity>
          </View>

          {subtitle ? <Text style={styles.subtitleText}>{subtitle}</Text> : null}

          <TextInput
            style={styles.textArea}
            value={reason}
            onChangeText={setReason}
            placeholder={placeholder}
            placeholderTextColor={colors.neutral.gray500}
            multiline
            numberOfLines={4}
          />

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmButton,
                isDestructive ? styles.confirmButtonDanger : styles.confirmButtonPrimary,
              ]}
              onPress={handleConfirm}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.neutral.white} size="small" />
              ) : (
                <Text style={styles.confirmButtonText}>{confirmText}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    width: "100%",
    maxWidth: 400,
    padding: 20,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  titleWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  titleText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  subtitleText: {
    fontSize: 13,
    color: colors.neutral.gray500,
    marginBottom: 12,
    lineHeight: 18,
  },
  textArea: {
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: colors.neutral.gray900,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
  },
  cancelButtonText: {
    color: colors.neutral.gray900,
    fontWeight: "bold",
    fontSize: 13,
  },
  confirmButton: {
    flex: 1.5,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  confirmButtonDanger: {
    backgroundColor: colors.status.danger,
  },
  confirmButtonPrimary: {
    backgroundColor: colors.primary.DEFAULT,
  },
  confirmButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
});
