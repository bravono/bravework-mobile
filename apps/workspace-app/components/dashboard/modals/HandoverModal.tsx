import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  ShieldCheck,
  CheckCircle2,
  Circle,
  X,
  AlertTriangle,
  FileCheck,
  Laptop,
  Lock,
} from "lucide-react-native";
import { Booking } from "../../../types/dashboard";
import { formatNaira } from "../../../utils/formatters";
import {
  STANDARD_PICKUP_CHECKLIST,
  STANDARD_RETURN_CHECKLIST,
  calculateEscrowBreakdown,
  validateHandoverChecklist,
  HandoverInspectionItem,
} from "../../../utils/handoverData";

export interface HandoverModalProps {
  visible: boolean;
  booking: Booking | null;
  mode: "pickup" | "return";
  onClose: () => void;
  onConfirmHandover: (bookingId: number, mode: "pickup" | "return", notes: string) => Promise<void>;
}

export default function HandoverModal({
  visible,
  booking,
  mode,
  onClose,
  onConfirmHandover,
}: HandoverModalProps) {
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [remarks, setRemarks] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  if (!visible || !booking) return null;

  const items: HandoverInspectionItem[] =
    mode === "pickup" ? STANDARD_PICKUP_CHECKLIST : STANDARD_RETURN_CHECKLIST;

  const toggleItem = (itemId: string) => {
    setChecklist((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const validation = validateHandoverChecklist(checklist, items);
  const escrow = calculateEscrowBreakdown(booking.amount);

  const isPickup = mode === "pickup";

  const handleConfirm = async () => {
    if (!validation.isComplete) {
      Alert.alert(
        "Incomplete Inspection",
        `Please complete all mandatory inspection items before confirming: \n\n• ${validation.pendingItems.join(
          "\n• "
        )}`
      );
      return;
    }

    setLoading(true);
    try {
      await onConfirmHandover(booking.id, mode, remarks);
      Alert.alert(
        isPickup ? "Pick-Up Confirmed" : "Return Verified",
        isPickup
          ? "Hardware pick-up confirmed! The equipment rental session is now active."
          : "Hardware return verified! Security deposit and owner payout have been released."
      );
      setChecklist({});
      setRemarks("");
      onClose();
    } catch (error: any) {
      Alert.alert("Handover Error", error.message || "Failed to process handover confirmation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerTitleRow}>
              <FileCheck color={colors.primary.DEFAULT} size={24} />
              <View>
                <Text style={styles.modalTitle}>
                  {isPickup ? "Hardware Pick-Up Inspection" : "Equipment Return Verification"}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {isPickup
                    ? "Verify hardware condition before taking possession"
                    : "Inspect device condition before closing rental and releasing escrow"}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={22} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* Device Info Card */}
            <View style={styles.deviceCard}>
              <View style={styles.deviceHeaderRow}>
                <Laptop color={colors.primary.DEFAULT} size={20} />
                <Text style={styles.deviceName}>{booking.deviceName}</Text>
              </View>
              <Text style={styles.bookingIdText}>Booking Reference: #{booking.id}</Text>
            </View>

            {/* Escrow & Security Deposit Card */}
            <View style={styles.escrowCard}>
              <View style={styles.escrowHeaderRow}>
                <Lock color="#1e40af" size={16} />
                <Text style={styles.escrowCardTitle}>Escrow Security Protection</Text>
              </View>
              <View style={styles.escrowGrid}>
                <View style={styles.escrowCol}>
                  <Text style={styles.escrowLabel}>Rental Amount</Text>
                  <Text style={styles.escrowVal}>{formatNaira(escrow.baseRentalKobo)}</Text>
                </View>
                <View style={styles.escrowCol}>
                  <Text style={styles.escrowLabel}>Refundable Deposit</Text>
                  <Text style={[styles.escrowVal, { color: "#16a34a" }]}>
                    {formatNaira(escrow.securityDepositKobo)}
                  </Text>
                </View>
                <View style={styles.escrowCol}>
                  <Text style={styles.escrowLabel}>Total in Escrow</Text>
                  <Text style={[styles.escrowVal, { color: "#2563eb" }]}>
                    {formatNaira(escrow.totalPaidKobo)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Inspection Checklist */}
            <View style={styles.checklistHeaderRow}>
              <Text style={styles.checklistSectionTitle}>Inspection Checklist</Text>
              <Text style={styles.checklistCountBadge}>
                {validation.completedCount} of {validation.totalCount} Verified
              </Text>
            </View>

            <View style={styles.checklistContainer}>
              {items.map((item) => {
                const isChecked = Boolean(checklist[item.id]);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.checklistItem, isChecked && styles.checklistItemChecked]}
                    onPress={() => toggleItem(item.id)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.checkboxWrapper}>
                      {isChecked ? (
                        <CheckCircle2 color="#16a34a" size={22} />
                      ) : (
                        <Circle color={colors.neutral.gray400} size={22} />
                      )}
                    </View>
                    <View style={styles.checklistTextCol}>
                      <Text style={[styles.checkItemTitle, isChecked && styles.checkItemTitleChecked]}>
                        {item.title}
                      </Text>
                      <Text style={styles.checkItemDesc}>{item.description}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Condition Remarks */}
            <Text style={styles.remarksLabel}>Condition Notes & Serial Observations (Optional)</Text>
            <TextInput
              style={styles.remarksInput}
              value={remarks}
              onChangeText={setRemarks}
              placeholder="e.g. Serial # verified. Minor surface scuff on outer corner noted."
              placeholderTextColor={colors.neutral.gray400}
              multiline
              numberOfLines={3}
            />

            {/* Actions */}
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  !validation.isComplete && styles.confirmButtonDisabled,
                ]}
                onPress={handleConfirm}
                disabled={loading || !validation.isComplete}
              >
                {loading ? (
                  <ActivityIndicator color={colors.neutral.white} size="small" />
                ) : (
                  <Text style={styles.confirmButtonText}>
                    {isPickup ? "Confirm Pick-Up" : "Verify Return & Release"}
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
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  modalSubtitle: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  scrollBody: {
    padding: 20,
    paddingBottom: 32,
  },
  deviceCard: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 14,
  },
  deviceHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  deviceName: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  bookingIdText: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  escrowCard: {
    backgroundColor: "#eff6ff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    marginBottom: 16,
  },
  escrowHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  escrowCardTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1e40af",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  escrowGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  escrowCol: {
    flex: 1,
  },
  escrowLabel: {
    fontSize: 10,
    color: "#6b7280",
    marginBottom: 2,
  },
  escrowVal: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  checklistHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  checklistSectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  checklistCountBadge: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    backgroundColor: "#f0fdf4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  checklistContainer: {
    gap: 10,
    marginBottom: 16,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.neutral.white,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray200,
    gap: 10,
  },
  checklistItemChecked: {
    borderColor: "#16a34a",
    backgroundColor: "#f0fdf4",
  },
  checkboxWrapper: {
    marginTop: 2,
  },
  checklistTextCol: {
    flex: 1,
  },
  checkItemTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  checkItemTitleChecked: {
    color: "#166534",
  },
  checkItemDesc: {
    fontSize: 11,
    color: colors.neutral.gray600,
    marginTop: 2,
    lineHeight: 15,
  },
  remarksLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
    marginBottom: 6,
  },
  remarksInput: {
    backgroundColor: colors.neutral.white,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray300,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.neutral.gray900,
    minHeight: 60,
    textAlignVertical: "top",
    marginBottom: 18,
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
  confirmButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
