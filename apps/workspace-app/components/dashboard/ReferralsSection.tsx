import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Share,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  Users,
  Copy,
  Check,
  Share2,
  Trophy,
  Percent,
  Plus,
  Ticket,
} from "lucide-react-native";
import { Referral, Coupon } from "../../types/dashboard";
import { formatNaira, formatDate } from "../../utils/formatters";

interface ReferralsSectionProps {
  referralCode: string | null;
  referrals: Referral[];
  coupons: Coupon[];
  isAdminOrInstructor?: boolean;
  onGenerateCode: () => Promise<void>;
  onCreateCoupon: (code: string, expiry: string) => Promise<void>;
}

export default function ReferralsSection({
  referralCode,
  referrals,
  coupons,
  isAdminOrInstructor,
  onGenerateCode,
  onCreateCoupon,
}: ReferralsSectionProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const [newCouponCode, setNewCouponCode] = useState<string>("");
  const [newCouponExpiry, setNewCouponExpiry] = useState<string>("");
  const [creatingCoupon, setCreatingCoupon] = useState<boolean>(false);

  const referralLink = referralCode
    ? `https://braveworkstudio.com/auth/signup?ref=${referralCode}`
    : "";

  const handleCopy = () => {
    if (!referralLink) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    Alert.alert("Copied", "Referral link copied to clipboard!");
  };

  const handleShare = async () => {
    if (!referralLink) return;
    try {
      await Share.share({
        message: `Join me on Bravework Studio - Africa's top edutainment and creative workspace! Sign up with my link: ${referralLink}`,
      });
    } catch {
      // Ignored
    }
  };

  const handleCreateCouponSubmit = async () => {
    if (!newCouponCode.trim() || !newCouponExpiry.trim()) {
      Alert.alert("Missing Fields", "Please specify a coupon code and expiration date (YYYY-MM-DD).");
      return;
    }

    setCreatingCoupon(true);
    try {
      await onCreateCoupon(newCouponCode.trim().toUpperCase(), newCouponExpiry.trim());
      setNewCouponCode("");
      setNewCouponExpiry("");
      Alert.alert("Coupon Created", "Your 10% promo coupon has been created.");
    } catch (error: any) {
      Alert.alert("Coupon Error", error.message || "Failed to create coupon.");
    } finally {
      setCreatingCoupon(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Partner Program Banner */}
      <View style={styles.bannerCard}>
        <View style={styles.badgeRow}>
          <Trophy color="#fed7aa" size={14} />
          <Text style={styles.badgeText}>Partner Program</Text>
        </View>
        <Text style={styles.bannerTitle}>Grow with us. Earn together.</Text>
        <Text style={styles.bannerSubtitle}>
          Invite your friends and colleagues to Bravework Studio. Earn passive commissions on every course enrollment and hardware rental transaction they make.
        </Text>
      </View>

      {/* Referral Link Box */}
      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>Your Invitation Link</Text>

        {!referralCode ? (
          <View style={styles.generateBox}>
            <Text style={styles.generatePrompt}>
              You have not activated your partner link yet.
            </Text>
            <TouchableOpacity style={styles.generateBtn} onPress={onGenerateCode}>
              <Text style={styles.generateBtnText}>Activate Partner Link</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.linkContainer}>
            <View style={styles.linkInputRow}>
              <Text style={styles.linkText} numberOfLines={1}>
                {referralLink}
              </Text>
              <TouchableOpacity style={styles.copyBtn} onPress={handleCopy}>
                {copied ? (
                  <Check color={colors.primary.DEFAULT} size={18} />
                ) : (
                  <Copy color={colors.secondary.DEFAULT} size={18} />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
              <Share2 color={colors.neutral.white} size={16} />
              <Text style={styles.shareBtnText}>Share Invitation Link</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Earning Rules */}
      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>Partner Earning Rules</Text>

        <View style={styles.ruleItem}>
          <View style={[styles.percentBadge, { backgroundColor: "#ecfdf5" }]}>
            <Text style={[styles.percentText, { color: colors.primary.DEFAULT }]}>10%</Text>
          </View>
          <View style={styles.ruleTextCol}>
            <Text style={styles.ruleHeading}>Course Purchases</Text>
            <Text style={styles.ruleSub}>
              Earn 10% commission on your invitee&apos;s first course purchase.
            </Text>
          </View>
        </View>

        <View style={styles.ruleItem}>
          <View style={[styles.percentBadge, { backgroundColor: "#f5f3ff" }]}>
            <Text style={[styles.percentText, { color: "#7c3aed" }]}>5%</Text>
          </View>
          <View style={styles.ruleTextCol}>
            <Text style={styles.ruleHeading}>Hardware Rentals</Text>
            <Text style={styles.ruleSub}>
              Earn 5% commission on all completed device rental transactions.
            </Text>
          </View>
        </View>
      </View>

      {/* Coupon Generator Section (Admin / Instructor only) */}
      {isAdminOrInstructor && (
        <View style={styles.sectionCard}>
          <View style={styles.couponHeaderRow}>
            <Ticket color={colors.primary.DEFAULT} size={20} />
            <Text style={styles.cardTitle}>Promo Coupons (10% Off)</Text>
          </View>
          <Text style={styles.couponDesc}>
            Generate custom promo codes for your students and followers.
          </Text>

          <View style={styles.couponFormRow}>
            <TextInput
              style={[styles.couponInput, { flex: 1 }]}
              value={newCouponCode}
              onChangeText={setNewCouponCode}
              placeholder="CODE (e.g. BRAVE10)"
              placeholderTextColor={colors.neutral.gray500}
              autoCapitalize="characters"
            />
            <TextInput
              style={[styles.couponInput, { flex: 1 }]}
              value={newCouponExpiry}
              onChangeText={setNewCouponExpiry}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.neutral.gray500}
            />
            <TouchableOpacity
              style={styles.createCouponBtn}
              onPress={handleCreateCouponSubmit}
              disabled={creatingCoupon}
            >
              <Plus color={colors.neutral.white} size={18} />
            </TouchableOpacity>
          </View>

          {coupons.length > 0 && (
            <View style={styles.couponsList}>
              {coupons.map((coupon) => (
                <View key={coupon.id} style={styles.couponRow}>
                  <Text style={styles.couponCodeText}>{coupon.coupon_code}</Text>
                  <Text style={styles.couponMetaText}>
                    {coupon.discount_amount}% OFF • Exp: {formatDate(coupon.expiration_date)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Your Network Table */}
      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>Your Network ({referrals.length})</Text>

        {referrals.length === 0 ? (
          <View style={styles.emptyNetworkBox}>
            <Users color={colors.neutral.gray500} size={32} />
            <Text style={styles.emptyNetworkText}>
              No users have joined using your link yet.
            </Text>
          </View>
        ) : (
          referrals.map((item, idx) => (
            <View
              key={idx}
              style={[styles.networkRow, idx > 0 && styles.networkRowBorder]}
            >
              <View style={styles.networkAvatar}>
                <Text style={styles.networkAvatarText}>
                  {item.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.networkInfoCol}>
                <Text style={styles.networkName}>{item.name}</Text>
                <Text style={styles.networkDate}>Joined {formatDate(item.date_joined)}</Text>
              </View>
              <Text style={styles.networkCommission}>
                {item.commission_earned > 0 ? formatNaira(item.commission_earned) : "—"}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  bannerCard: {
    backgroundColor: colors.secondary.DEFAULT,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.white,
    textTransform: "uppercase",
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 6,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray200,
    lineHeight: 18,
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
  generateBox: {
    alignItems: "center",
    paddingVertical: 14,
  },
  generatePrompt: {
    fontSize: 13,
    color: colors.neutral.gray500,
    marginBottom: 10,
    textAlign: "center",
  },
  generateBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  generateBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  linkContainer: {
    gap: 10,
  },
  linkInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  linkText: {
    flex: 1,
    fontSize: 12,
    color: colors.neutral.gray700,
    fontWeight: "600",
  },
  copyBtn: {
    padding: 6,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  shareBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  ruleItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  percentBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  percentText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  ruleTextCol: {
    flex: 1,
  },
  ruleHeading: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  ruleSub: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  couponHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  couponDesc: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 12,
  },
  couponFormRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  couponInput: {
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    color: colors.neutral.gray900,
  },
  createCouponBtn: {
    backgroundColor: colors.primary.DEFAULT,
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  couponsList: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 8,
    gap: 6,
  },
  couponRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  couponCodeText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  couponMetaText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  emptyNetworkBox: {
    paddingVertical: 20,
    alignItems: "center",
    gap: 6,
  },
  emptyNetworkText: {
    fontSize: 13,
    color: colors.neutral.gray500,
    textAlign: "center",
  },
  networkRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  networkRowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
  },
  networkAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  networkAvatarText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2563eb",
  },
  networkInfoCol: {
    flex: 1,
  },
  networkName: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  networkDate: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 1,
  },
  networkCommission: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
});
