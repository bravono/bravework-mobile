import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import {
  Wallet,
  TrendingUp,
  Laptop,
  CreditCard,
  Info,
  ArrowUpRight,
  History,
} from "lucide-react-native";
import { WalletData } from "../../types/dashboard";
import { formatNaira, KOBO_PER_NAIRA } from "../../utils/formatters";
import { BankAccountDetails, maskAccountNumber } from "../../utils/bankData";

interface WalletSectionProps {
  walletData: WalletData | null;
  savedBank?: BankAccountDetails | null;
  onRequestPayoutPress: () => void;
}

export default function WalletSection({
  walletData,
  savedBank,
  onRequestPayoutPress,
}: WalletSectionProps) {
  const balanceKobo = walletData?.balance || 0;
  const referralKobo = walletData?.breakdown?.referral || 0;
  const rentalKobo = walletData?.breakdown?.rental || 0;
  const usedKobo = walletData?.breakdown?.used || 0;

  const totalEarnings = referralKobo + rentalKobo;
  const referralPercent =
    totalEarnings > 0 ? Math.round((referralKobo / totalEarnings) * 100) : 0;
  const rentalPercent =
    totalEarnings > 0 ? Math.round((rentalKobo / totalEarnings) * 100) : 0;

  return (
    <View style={styles.container}>
      {/* Main Balance Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroHeaderRow}>
          <Text style={styles.heroSub}>Total Withdrawable Balance</Text>
          <TouchableOpacity
            style={styles.payoutButton}
            onPress={onRequestPayoutPress}
            activeOpacity={0.8}
          >
            <ArrowUpRight color={colors.neutral.white} size={15} />
            <Text style={styles.payoutButtonText}>Request Payout</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.heroBalanceText}>{formatNaira(balanceKobo)}</Text>

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>Referral Income</Text>
            <Text style={styles.heroStatValue}>{formatNaira(referralKobo)}</Text>
          </View>

          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>Rental Income</Text>
            <Text style={styles.heroStatValue}>{formatNaira(rentalKobo)}</Text>
          </View>

          <View style={styles.heroStatCol}>
            <Text style={styles.heroStatLabel}>Total Used</Text>
            <Text style={[styles.heroStatValue, { color: "#f87171" }]}>
              {formatNaira(usedKobo)}
            </Text>
          </View>
        </View>
      </View>

      {/* Earnings Distribution Breakdown */}
      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>Earnings Distribution</Text>

        <View style={styles.distItem}>
          <View style={styles.distHeaderRow}>
            <View style={styles.distLabelRow}>
              <View style={[styles.distIconBox, { backgroundColor: "#eff6ff" }]}>
                <TrendingUp color="#2563eb" size={14} />
              </View>
              <Text style={styles.distLabelText}>Referral Commissions</Text>
            </View>
            <Text style={[styles.distPercentText, { color: "#2563eb" }]}>
              {referralPercent}%
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${referralPercent}%`, backgroundColor: "#2563eb" }]} />
          </View>
        </View>

        <View style={styles.distItem}>
          <View style={styles.distHeaderRow}>
            <View style={styles.distLabelRow}>
              <View style={[styles.distIconBox, { backgroundColor: "#f5f3ff" }]}>
                <Laptop color="#7c3aed" size={14} />
              </View>
              <Text style={styles.distLabelText}>Hardware Rental Earnings</Text>
            </View>
            <Text style={[styles.distPercentText, { color: "#7c3aed" }]}>
              {rentalPercent}%
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${rentalPercent}%`, backgroundColor: "#7c3aed" }]} />
          </View>
        </View>
      </View>

      {/* Bank Account Info Card */}
      <View style={styles.bankCard}>
        <View style={styles.bankHeaderRow}>
          <View style={styles.bankTitleLeft}>
            <CreditCard color={colors.neutral.white} size={20} />
            <Text style={styles.bankTitle}>Settlement Bank Account</Text>
          </View>
          <TouchableOpacity
            style={styles.changeBankBtn}
            onPress={onRequestPayoutPress}
            activeOpacity={0.8}
          >
            <Text style={styles.changeBankBtnText}>
              {savedBank ? "Update Bank" : "Link Bank"}
            </Text>
          </TouchableOpacity>
        </View>

        {savedBank ? (
          <View style={styles.bankDetailsContent}>
            <Text style={styles.bankNameText}>{savedBank.bankName}</Text>
            <View style={styles.bankMetaRow}>
              <Text style={styles.bankAccountNumText}>
                {maskAccountNumber(savedBank.accountNumber)}
              </Text>
              <Text style={styles.bankAccountHolderText}>• {savedBank.accountName}</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.bankDesc}>
            No settlement bank account linked yet. Link your Nigerian bank account to receive withdrawal payouts.
          </Text>
        )}
      </View>

      {/* Payout Rules Card */}
      <View style={styles.rulesCard}>
        <View style={styles.rulesHeaderRow}>
          <Info color="#b45309" size={18} />
          <Text style={styles.rulesTitle}>Payout Rules</Text>
        </View>
        <Text style={styles.ruleItem}>• Minimum payout threshold: ₦5,000</Text>
        <Text style={styles.ruleItem}>• Processing turnaround: 24 - 48 business hours</Text>
        <Text style={styles.ruleItem}>• Flat transfer processing fee: ₦100</Text>
      </View>

      {/* Recent Activity */}
      <View style={styles.sectionCard}>
        <View style={styles.activityHeaderRow}>
          <Text style={styles.cardTitle}>Recent Activity</Text>
          <History color={colors.neutral.gray500} size={18} />
        </View>
        <View style={styles.emptyActivityBox}>
          <Text style={styles.emptyActivityText}>No recent transactions yet.</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  heroCard: {
    backgroundColor: colors.secondary.dark,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  heroHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  heroSub: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray200,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  payoutButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 4,
  },
  payoutButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  heroBalanceText: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 16,
  },
  heroStatsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.15)",
    paddingTop: 14,
  },
  heroStatCol: {
    flex: 1,
  },
  heroStatLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.neutral.gray200,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  heroStatValue: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  sectionCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 12,
  },
  distItem: {
    marginBottom: 12,
  },
  distHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  distLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  distIconBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  distLabelText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray900,
  },
  distPercentText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  progressTrack: {
    height: 6,
    backgroundColor: colors.neutral.gray100,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  bankCard: {
    backgroundColor: "#1e40af",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  bankHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  bankTitleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bankTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  changeBankBtn: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  changeBankBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  bankDetailsContent: {
    backgroundColor: "rgba(0, 0, 0, 0.15)",
    padding: 12,
    borderRadius: 12,
  },
  bankNameText: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.white,
  },
  bankMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  bankAccountNumText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#bfdbfe",
    letterSpacing: 0.5,
  },
  bankAccountHolderText: {
    fontSize: 12,
    color: "#dbeafe",
  },
  bankDesc: {
    fontSize: 12,
    color: "#bfdbfe",
    lineHeight: 16,
  },
  rulesCard: {
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: "#fde68a",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  rulesHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  rulesTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#92400e",
    textTransform: "uppercase",
  },
  ruleItem: {
    fontSize: 12,
    color: "#92400e",
    marginBottom: 4,
    lineHeight: 16,
  },
  activityHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  emptyActivityBox: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyActivityText: {
    fontSize: 13,
    color: colors.neutral.gray500,
  },
});
