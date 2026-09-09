import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  Wallet,
  Info,
  X,
  Building2,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  UserCheck,
} from "lucide-react-native";
import { formatNaira, KOBO_PER_NAIRA } from "../../../utils/formatters";
import {
  NIGERIAN_BANKS,
  validateNuban,
  resolveAccountName,
  calculateWithdrawalBreakdown,
  MIN_PAYOUT_NAIRA,
  FLAT_TRANSFER_FEE_NAIRA,
  BankAccountDetails,
} from "../../../utils/bankData";

interface PayoutModalProps {
  visible: boolean;
  availableBalanceKobo: number;
  initialBankDetails?: BankAccountDetails | null;
  onClose: () => void;
  onRequestPayout: (data: {
    amountKobo: number;
    bankCode: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
  }) => Promise<void>;
  onSaveBankDetails?: (details: BankAccountDetails) => void;
}

export default function PayoutModal({
  visible,
  availableBalanceKobo,
  initialBankDetails,
  onClose,
  onRequestPayout,
  onSaveBankDetails,
}: PayoutModalProps) {
  const [amountNaira, setAmountNaira] = useState<string>("");
  const [selectedBankCode, setSelectedBankCode] = useState<string>(
    initialBankDetails?.bankCode || NIGERIAN_BANKS[0].code
  );
  const [accountNumber, setAccountNumber] = useState<string>(
    initialBankDetails?.accountNumber || ""
  );
  const [accountName, setAccountName] = useState<string>(
    initialBankDetails?.accountName || ""
  );
  const [isBankPickerOpen, setIsBankPickerOpen] = useState<boolean>(false);
  const [resolvingName, setResolvingName] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const availableNaira = availableBalanceKobo / KOBO_PER_NAIRA;

  // Populate from initial props
  useEffect(() => {
    if (initialBankDetails) {
      setSelectedBankCode(initialBankDetails.bankCode);
      setAccountNumber(initialBankDetails.accountNumber);
      setAccountName(initialBankDetails.accountName);
    }
  }, [initialBankDetails, visible]);

  // Real-time NUBAN resolution
  useEffect(() => {
    if (validateNuban(accountNumber) && selectedBankCode) {
      setResolvingName(true);
      const timer = setTimeout(() => {
        const resolved = resolveAccountName(selectedBankCode, accountNumber, accountName || "Verified Account Holder");
        setAccountName(resolved);
        setResolvingName(false);
      }, 350);
      return () => clearTimeout(timer);
    } else if (accountNumber.length < 10) {
      setAccountName("");
    }
  }, [accountNumber, selectedBankCode]);

  const selectedBank = NIGERIAN_BANKS.find((b) => b.code === selectedBankCode) || NIGERIAN_BANKS[0];

  const handleMax = () => {
    setAmountNaira(String(Math.floor(availableNaira)));
  };

  const parsedAmount = parseFloat(amountNaira) || 0;
  const breakdown = calculateWithdrawalBreakdown(parsedAmount, availableBalanceKobo);

  const handleSubmit = async () => {
    if (!validateNuban(accountNumber)) {
      Alert.alert("Invalid Account Number", "Please enter a valid 10-digit NUBAN account number.");
      return;
    }

    if (!accountName.trim()) {
      Alert.alert("Account Not Resolved", "Please ensure your account name has been resolved before proceeding.");
      return;
    }

    if (!breakdown.isValid) {
      Alert.alert("Validation Error", breakdown.errorMessage || "Please check withdrawal amount.");
      return;
    }

    setLoading(true);
    try {
      const bankDetails: BankAccountDetails = {
        bankCode: selectedBank.code,
        bankName: selectedBank.name,
        accountNumber: accountNumber.trim(),
        accountName: accountName.trim(),
      };

      await onRequestPayout({
        amountKobo: breakdown.totalDebitKobo,
        ...bankDetails,
      });

      if (onSaveBankDetails) {
        onSaveBankDetails(bankDetails);
      }

      Alert.alert(
        "Payout Requested",
        `Withdrawal request of ${formatNaira(breakdown.totalDebitKobo)} to ${selectedBank.name} (${accountNumber.slice(-4)}) has been submitted and will be processed within 24-48 business hours.`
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
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleWithIcon}>
              <Wallet color={colors.primary.DEFAULT} size={20} />
              <Text style={styles.titleText}>Request Bank Payout</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Balance Banner */}
            <View style={styles.balanceInfoBox}>
              <Text style={styles.balanceInfoLabel}>Available Withdrawable Balance</Text>
              <Text style={styles.balanceInfoValue}>{formatNaira(availableBalanceKobo)}</Text>
            </View>

            {/* Destination Bank Account Section */}
            <Text style={styles.sectionHeader}>Settlement Bank Account</Text>

            {/* Bank Selector Button */}
            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>Destination Bank</Text>
              <TouchableOpacity
                style={styles.bankPickerButton}
                onPress={() => setIsBankPickerOpen(!isBankPickerOpen)}
                activeOpacity={0.8}
              >
                <Building2 color={colors.primary.DEFAULT} size={18} />
                <Text style={styles.bankPickerText} numberOfLines={1}>
                  {selectedBank.name}
                </Text>
                <ChevronDown color={colors.neutral.gray500} size={18} />
              </TouchableOpacity>
            </View>

            {/* Bank Dropdown List */}
            {isBankPickerOpen && (
              <View style={styles.bankDropdown}>
                <ScrollView style={styles.bankDropdownScroll} nestedScrollEnabled>
                  {NIGERIAN_BANKS.map((b) => (
                    <TouchableOpacity
                      key={b.id}
                      style={[
                        styles.bankOptionItem,
                        b.code === selectedBankCode && styles.bankOptionItemActive,
                      ]}
                      onPress={() => {
                        setSelectedBankCode(b.code);
                        setIsBankPickerOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.bankOptionText,
                          b.code === selectedBankCode && styles.bankOptionTextActive,
                        ]}
                      >
                        {b.name}
                      </Text>
                      {b.code === selectedBankCode && (
                        <CheckCircle2 color={colors.primary.DEFAULT} size={16} />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Account Number Input */}
            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>10-Digit NUBAN Account Number</Text>
              <View style={styles.accountNumberInputRow}>
                <CreditCard color={colors.neutral.gray500} size={18} style={styles.fieldIcon} />
                <TextInput
                  style={styles.accountNumberInput}
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  placeholder="e.g. 0123456789"
                  placeholderTextColor={colors.neutral.gray400}
                  keyboardType="numeric"
                  maxLength={10}
                />
                {resolvingName && <ActivityIndicator size="small" color={colors.primary.DEFAULT} />}
                {!resolvingName && validateNuban(accountNumber) && (
                  <CheckCircle2 color="#16a34a" size={18} />
                )}
              </View>
            </View>

            {/* Resolved Account Name Banner */}
            {accountName ? (
              <View style={styles.resolvedNameBox}>
                <UserCheck color="#15803d" size={16} />
                <View style={styles.resolvedNameCol}>
                  <Text style={styles.resolvedNameLabel}>Account Name (Verified)</Text>
                  <Text style={styles.resolvedNameText}>{accountName}</Text>
                </View>
              </View>
            ) : null}

            {/* Withdrawal Amount Input */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Payout Amount (NGN)</Text>
                <TouchableOpacity onPress={handleMax}>
                  <Text style={styles.maxLink}>Max</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.textInput}
                value={amountNaira}
                onChangeText={setAmountNaira}
                placeholder="e.g. 10000"
                placeholderTextColor={colors.neutral.gray400}
                keyboardType="numeric"
              />
            </View>

            {/* Summary Breakdown */}
            {parsedAmount > 0 && (
              <View style={styles.breakdownBox}>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Requested Amount:</Text>
                  <Text style={styles.breakdownValue}>
                    NGN {breakdown.requestedAmountNaira.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Transfer Processing Fee:</Text>
                  <Text style={styles.breakdownValue}>
                    - NGN {FLAT_TRANSFER_FEE_NAIRA.toLocaleString()}
                  </Text>
                </View>
                <View style={[styles.breakdownRow, styles.breakdownTotalRow]}>
                  <Text style={styles.breakdownTotalLabel}>Net Payout to Bank:</Text>
                  <Text style={styles.breakdownTotalValue}>
                    NGN {breakdown.netPayoutNaira.toLocaleString()}
                  </Text>
                </View>
              </View>
            )}

            {/* Rules Banner */}
            <View style={styles.rulesBox}>
              <Info color="#b45309" size={16} />
              <Text style={styles.rulesText}>
                Min: NGN {MIN_PAYOUT_NAIRA.toLocaleString()} • Flat transfer fee: NGN {FLAT_TRANSFER_FEE_NAIRA} • 24-48h turnaround
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  (!breakdown.isValid || !accountName) && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={loading || !breakdown.isValid || !accountName}
              >
                {loading ? (
                  <ActivityIndicator color={colors.neutral.white} size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Confirm Withdrawal</Text>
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
  modalCard: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "92%",
    paddingTop: 18,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
  },
  titleWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  titleText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
  },
  balanceInfoBox: {
    backgroundColor: "#eff6ff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  balanceInfoLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1e40af",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  balanceInfoValue: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
    marginBottom: 6,
  },
  bankPickerButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray300,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  bankPickerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: colors.neutral.gray900,
  },
  bankDropdown: {
    backgroundColor: colors.neutral.white,
    borderWidth: 1.5,
    borderColor: colors.primary.DEFAULT,
    borderRadius: 12,
    marginTop: -8,
    marginBottom: 14,
    maxHeight: 180,
    overflow: "hidden",
    elevation: 4,
  },
  bankDropdownScroll: {
    paddingVertical: 4,
  },
  bankOptionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray100,
  },
  bankOptionItemActive: {
    backgroundColor: "#eff6ff",
  },
  bankOptionText: {
    fontSize: 13,
    color: colors.neutral.gray800,
  },
  bankOptionTextActive: {
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  accountNumberInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray300,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  fieldIcon: {
    marginRight: 8,
  },
  accountNumberInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: "600",
    color: colors.neutral.gray900,
  },
  resolvedNameBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    padding: 10,
    borderRadius: 12,
    marginBottom: 14,
  },
  resolvedNameCol: {
    flex: 1,
  },
  resolvedNameLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#166534",
    textTransform: "uppercase",
  },
  resolvedNameText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#14532d",
    marginTop: 1,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  maxLink: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  textInput: {
    backgroundColor: colors.neutral.white,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray300,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: "600",
    color: colors.neutral.gray900,
  },
  breakdownBox: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  breakdownLabel: {
    fontSize: 12,
    color: colors.neutral.gray600,
  },
  breakdownValue: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray800,
  },
  breakdownTotalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
    paddingTop: 6,
    marginTop: 4,
  },
  breakdownTotalLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  breakdownTotalValue: {
    fontSize: 14,
    fontWeight: "900",
    color: "#16a34a",
  },
  rulesBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: "#fef3c7",
    padding: 10,
    borderRadius: 10,
    marginBottom: 18,
  },
  rulesText: {
    flex: 1,
    fontSize: 11,
    color: "#92400e",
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
