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
import { Gift, DollarSign, Calendar, FileText, X } from "lucide-react-native";
import { CustomOffer, Order } from "../../../types/dashboard";
import { KOBO_PER_NAIRA } from "../../../utils/formatters";

interface CustomOfferModalProps {
  visible: boolean;
  offerToEdit: CustomOffer | null;
  orders: Order[];
  onClose: () => void;
  onSave: (offerData: Record<string, any>) => Promise<void>;
}

export default function CustomOfferModal({
  visible,
  offerToEdit,
  orders,
  onClose,
  onSave,
}: CustomOfferModalProps) {
  const [orderId, setOrderId] = useState<string>("");
  const [offerAmountNaira, setOfferAmountNaira] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [expiresAt, setExpiresAt] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (offerToEdit) {
      setOrderId(String(offerToEdit.orderId || ""));
      setOfferAmountNaira(offerToEdit.offerAmount ? String(offerToEdit.offerAmount / KOBO_PER_NAIRA) : "");
      setDescription(offerToEdit.description || "");
      setExpiresAt(offerToEdit.expiresAt ? offerToEdit.expiresAt.slice(0, 10) : "");
    } else {
      setOrderId(orders.length > 0 ? String(orders[0].id) : "");
      setOfferAmountNaira("");
      setDescription("");
      setExpiresAt(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    }
  }, [offerToEdit, orders, visible]);

  const handleSubmit = async () => {
    const amountNum = parseFloat(offerAmountNaira);
    if (isNaN(amountNum) || amountNum <= 0) {
      Alert.alert("Validation Error", "Please provide a valid offer amount.");
      return;
    }
    if (!description.trim()) {
      Alert.alert("Validation Error", "Please provide an offer description.");
      return;
    }

    setLoading(true);
    try {
      await onSave({
        order_id: orderId,
        offer_amount_in_kobo: Math.round(amountNum * KOBO_PER_NAIRA),
        description: description.trim(),
        expires_at: expiresAt || undefined,
      });
      Alert.alert("Success", offerToEdit ? "Custom offer updated." : "Custom offer created.");
      onClose();
    } catch (error: any) {
      Alert.alert("Submission Error", error.message || "Failed to save custom offer.");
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
              <Gift color={colors.tertiary.DEFAULT} size={22} />
              <Text style={styles.modalTitle}>
                {offerToEdit ? "Edit Custom Offer" : "Create Custom Offer"}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={22} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Associated Order ID</Text>
              <TextInput
                style={styles.textInput}
                value={orderId}
                onChangeText={setOrderId}
                placeholder="Enter or select Order ID"
                placeholderTextColor={colors.neutral.gray500}
                editable={!offerToEdit}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Offer Amount (₦)</Text>
              <View style={styles.iconInputWrapper}>
                <DollarSign color={colors.neutral.gray500} size={18} />
                <TextInput
                  style={styles.iconTextInput}
                  value={offerAmountNaira}
                  onChangeText={setOfferAmountNaira}
                  placeholder="e.g. 50000"
                  placeholderTextColor={colors.neutral.gray500}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Expires On (YYYY-MM-DD)</Text>
              <View style={styles.iconInputWrapper}>
                <Calendar color={colors.neutral.gray500} size={18} />
                <TextInput
                  style={styles.iconTextInput}
                  value={expiresAt}
                  onChangeText={setExpiresAt}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.neutral.gray500}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Offer Scope & Deliverables</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Detail the milestones, revisions, and deliverable items for this offer..."
                placeholderTextColor={colors.neutral.gray500}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color={colors.neutral.white} size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {offerToEdit ? "Update Offer" : "Send Offer"}
                  </Text>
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
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  iconInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  iconTextInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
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
    marginTop: 16,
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
