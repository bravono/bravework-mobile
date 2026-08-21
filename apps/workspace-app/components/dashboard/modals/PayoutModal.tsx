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
import { Wallet, Info, X } from "lucide-react-native";
import { formatNaira, KOBO_PER_NAIRA } from "../../../utils/formatters";

interface PayoutModalProps {
  visible: boolean;
  availableBalanceKobo: number;
  onClose: () => void;
  onRequestPayout: (amountKobo: number) => Promise<void>;
}

export default function PayoutModal({
  visible,
  availableBalanceKobo,
  onClose,
  onRequestPayout,
}: PayoutModalProps) {
  const [amountNaira, setAmountNaira] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const availableNaira = availableBalanceKobo / KOBO_PER_NAIRA;
  const MIN_PAYOUT_NAIRA = 5000;

  const handleMax = () => {
    setAmountNaira(String(Math.floor(availableNaira)));
  };

  const handleSubmit = async () => {
    const amount = parseFloat(amountNaira);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid payout amount.");
      return;
    }
    if (amount < MIN_PAYOUT_NAIRA) {
      Alert.alert(
        "Threshold Not Met",
        `Minimum payout request is ₦${MIN_PAYOUT_NAIRA.toLocaleString()}.`
      );
      return;
    }
    if (amount > availableNaira) {
      Alert.alert(
        "Insufficient Balance",
        `Requested amount exceeds your available balance of ${formatNaira(availableBalanceKobo)}.`
      );
      return;
    }

    setLoading(true);
    try {
      await onRequestPayout(Math.round(amount * KOBO_PER_NAIRA));
      Alert.alert(
        "Payout Requested",
        "Your withdrawal request has been submitted and will be processed within 24-48 business hours."
      );
      setAmountNaira("");
      onClose();
    } catch (error: any) {
      Alert.alert("Request Failed", error.message || "Failed to submit payout request.");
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
              <Wallet color={colors.primary.DEFAULT} size={20} />
              <Text style={styles.titleText}>Request Payout</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={20} />
            </TouchableOpacity>
          </View>

          <View style={styles.balanceInfoBox}>
            <Text style={styles.balanceInfoLabel}>Available for Withdrawal</Text>
            <Text style={styles.balanceInfoValue}>{formatNaira(availableBalanceKobo)}</Text>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>Payout Amount (₦)</Text>
              <TouchableOpacity onPress={handleMax}>
                <Text style={styles.maxLink}>Max</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.textInput}
              value={amountNaira}
              onChangeText={setAmountNaira}
              placeholder="e.g. 10000"
              placeholderTextColor={colors.neutral.gray500}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.rulesBox}>
            <Info color="#b45309" size={16} />
            <Text style={styles.rulesText}>
              Min: ₦5,000 • 24-48h processing • Flat withdrawal fee: ₦100
            </Text>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={colors.neutral.white} size="small" />
              ) : (
                <Text style={styles.submitButtonText}>Confirm Withdrawal</Text>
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
    marginBottom: 12,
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
  balanceInfoBox: {
    backgroundColor: colors.neutral.gray50,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  balanceInfoLabel: {
    fontSize: 11,
    color: colors.neutral.gray500,
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  balanceInfoValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  inputGroup: {
    marginBottom: 12,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  maxLink: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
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
  rulesBox: {
    flexDirection: "row",
    backgroundColor: "#fef3c7",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  rulesText: {
    flex: 1,
    fontSize: 11,
    color: "#92400e",
    fontWeight: "500",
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
  submitButton: {
    flex: 1.5,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
  },
  submitButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
});
