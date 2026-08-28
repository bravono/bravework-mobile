import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { useAuth } from "../../context/auth";
import UserStatusBar from "../../components/common/UserStatusBar";
import {
  Wifi,
  Gift,
  Phone,
  Clock,
  Coffee,
  GraduationCap,
  CheckCircle2,
  Zap,
  ChevronRight,
  ShieldCheck,
} from "lucide-react-native";

export default function HubScreen() {
  const { apiClient, user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [phoneInput, setPhoneInput] = useState(user?.phone || "");
  const [voucherCodeInput, setVoucherCodeInput] = useState("");
  const [activeSession, setActiveSession] = useState<{
    remainingMinutes: number;
    voucherCode: string;
    rateLimit: string;
  } | null>(null);

  const [downloadClaimed, setDownloadClaimed] = useState(false);
  const [contactClaimed, setContactClaimed] = useState(false);

  // Mock MAC for mobile device demo
  const [mockMac] = useState("BW:MO:BI:LE:44:88");

  useEffect(() => {
    fetchSessionStatus();
  }, []);

  const fetchSessionStatus = async () => {
    try {
      const res = await apiClient.getWifiStatus(mockMac);
      if (res.active && res.session) {
        setActiveSession(res.session);
      }
    } catch {
      // Ignored
    }
  };

  const handleClaimDownloadPass = async () => {
    setLoading(true);
    try {
      const res = await apiClient.claimAppDownloadVoucher({
        fullName: user?.name || user?.email?.split("@")[0] || "Mobile App User",
        phone: phoneInput || user?.phone,
        userId: user?.id,
        macAddress: mockMac,
        interestSegment: "ACADEMY_STUDENT",
      });

      setDownloadClaimed(true);
      Alert.alert("🎉 Welcome Bonus Claimed!", res.message);
      fetchSessionStatus();
    } catch (err: any) {
      Alert.alert("Claim Failed", err.message || "Could not claim download bonus.");
    } finally {
      setLoading(false);
    }
  };

  const handleClaimContactBonus = async () => {
    if (!phoneInput.trim()) {
      Alert.alert("Phone Required", "Please enter your WhatsApp or phone number.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.claimContactBonus({
        phone: phoneInput.trim(),
        fullName: user?.name || "Mobile App User",
        userId: user?.id,
        macAddress: mockMac,
      });

      setContactClaimed(true);
      Alert.alert("🚀 +30 Mins Bonus Added!", res.message);
      fetchSessionStatus();
    } catch (err: any) {
      Alert.alert("Bonus Failed", err.message || "Could not claim contact bonus.");
    } finally {
      setLoading(false);
    }
  };

  const handleRedeemCode = async () => {
    if (!voucherCodeInput.trim()) {
      Alert.alert("Code Required", "Please enter a valid voucher code.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.redeemWifiVoucher(voucherCodeInput.trim(), mockMac);
      setVoucherCodeInput("");
      Alert.alert("Device Connected!", res.message);
      fetchSessionStatus();
    } catch (err: any) {
      Alert.alert("Redemption Failed", err.message || "Invalid or expired voucher.");
    } finally {
      setLoading(false);
    }
  };

  const handleOrderSnack = async (itemName: string, itemId: number, wifiBonus: string) => {
    setLoading(true);
    try {
      const res = await apiClient.createHubOrder({
        items: [{ itemId, quantity: 1 }],
        guestName: user?.name || "Lounge Guest",
        guestPhone: phoneInput || user?.phone,
        userId: user?.id,
        macAddress: mockMac,
      });

      Alert.alert("Order Placed!", `${itemName} ordered successfully. ${res.message}`);
      fetchSessionStatus();
    } catch (err: any) {
      Alert.alert("Order Failed", err.message || "Could not complete order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.neutral.gray50 }}>
      <UserStatusBar user={user} />
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Hero Header */}
        <View style={styles.hero}>
        <View style={styles.heroTagRow}>
          <View style={styles.badgeLive}>
            <Wifi color={colors.primary.DEFAULT} size={14} />
            <Text style={styles.badgeLiveText}>Starlink 150+ Mbps</Text>
          </View>
        </View>
        <Text style={styles.heroTitle}>Bravework Hub & Lounge</Text>
        <Text style={styles.heroSubtitle}>
          Physical lounge workspace, high-speed Wi-Fi tokens, and zero-rated video learning.
        </Text>
      </View>

      {/* Active Session Status */}
      {activeSession ? (
        <View style={styles.sessionCard}>
          <View style={styles.sessionHeader}>
            <View style={styles.sessionIconWrapper}>
              <Clock color={colors.neutral.white} size={22} />
            </View>
            <View style={styles.sessionInfo}>
              <Text style={styles.sessionStatusLabel}>INTERNET ACCESS ACTIVE</Text>
              <Text style={styles.sessionTimeText}>
                {activeSession.remainingMinutes} Minutes Remaining
              </Text>
              <Text style={styles.sessionVoucherText}>
                Voucher: {activeSession.voucherCode} • Speed: {activeSession.rateLimit}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      {/* Tiered Free Wi-Fi Onboarding Vouchers */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Claim Free Starlink Wi-Fi</Text>
        <Text style={styles.sectionSubtitle}>
          Get 30 mins free for downloading the app, plus 30 mins for contact access (Total 60 mins).
        </Text>

        {/* Step 1: App Download Bonus */}
        <View style={styles.actionCard}>
          <View style={styles.actionCardHeader}>
            <View style={styles.actionIcon}>
              <Gift color={colors.primary.DEFAULT} size={20} />
            </View>
            <View style={styles.actionTextWrapper}>
              <View style={styles.pillRow}>
                <Text style={styles.pillText}>STEP 1</Text>
                <Text style={styles.pillHighlight}>+30 MINS FREE</Text>
              </View>
              <Text style={styles.actionTitle}>App Download Pass</Text>
              <Text style={styles.actionDesc}>
                Instant high-speed access awarded for joining the Bravework mobile app.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, downloadClaimed && styles.disabledButton]}
            onPress={handleClaimDownloadPass}
            disabled={loading || downloadClaimed}
          >
            {downloadClaimed ? (
              <View style={styles.buttonRow}>
                <CheckCircle2 color={colors.neutral.white} size={16} />
                <Text style={styles.buttonText}>30-Min Pass Claimed</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>Claim 30 Minutes Free Wi-Fi</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Step 2: Contact Access Bonus */}
        <View style={styles.actionCard}>
          <View style={styles.actionCardHeader}>
            <View style={styles.actionIcon}>
              <Phone color={colors.tertiary.DEFAULT} size={20} />
            </View>
            <View style={styles.actionTextWrapper}>
              <View style={styles.pillRow}>
                <Text style={styles.pillText}>STEP 2</Text>
                <Text style={styles.pillOrangeHighlight}>+30 MINS BONUS</Text>
              </View>
              <Text style={styles.actionTitle}>Contact Access / WhatsApp Sync</Text>
              <Text style={styles.actionDesc}>
                Double your time to a full 60 minutes free session.
              </Text>
            </View>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Enter WhatsApp / Phone Number"
            placeholderTextColor={colors.neutral.gray500}
            keyboardType="phone-pad"
            value={phoneInput}
            onChangeText={setPhoneInput}
          />

          <TouchableOpacity
            style={[styles.orangeButton, contactClaimed && styles.disabledButton]}
            onPress={handleClaimContactBonus}
            disabled={loading || contactClaimed}
          >
            {contactClaimed ? (
              <View style={styles.buttonRow}>
                <CheckCircle2 color={colors.neutral.white} size={16} />
                <Text style={styles.buttonText}>Total 60 Mins Active</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>Claim +30 Mins Bonus (60 Mins Total)</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Zero-Rated Free Video Classroom */}
      <View style={styles.section}>
        <View style={styles.zeroRatedBanner}>
          <GraduationCap color={colors.primary.DEFAULT} size={24} />
          <View style={styles.zeroRatedTextWrapper}>
            <Text style={styles.zeroRatedTitle}>Free Video Streaming Zone</Text>
            <Text style={styles.zeroRatedDesc}>
              Students can watch all Academy YouTube course lessons inside the hub without consuming paid Wi-Fi minutes!
            </Text>
          </View>
        </View>
      </View>

      {/* Lounge Food & Drink Bar */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Lounge Snack & Refreshment Bar</Text>
          <Coffee color={colors.tertiary.DEFAULT} size={20} />
        </View>
        <Text style={styles.sectionSubtitle}>
          Order food or drinks at the lounge and receive automatic Wi-Fi session tokens.
        </Text>

        {[
          { id: 1, name: "Gourmet Roasted Peanuts", price: "₦500", wifi: "+30 Mins", desc: "Crunchy salted snack" },
          { id: 2, name: "Chilled Bottled Water", price: "₦300", wifi: "+30 Mins", desc: "75cl pure spring water" },
          { id: 3, name: "Crispy Small Chops Platter", price: "₦2,000", wifi: "+1 Hour", desc: "Samosas & puff puff" },
          { id: 5, name: "Spicy Goat / Fish Pepper Soup", price: "₦3,500", wifi: "+2 Hours", desc: "Steaming aromatic soup" },
          { id: 6, name: "Special Jollof Rice Combo", price: "₦5,000", wifi: "+3 Hours", desc: "Party jollof & grilled chicken" },
        ].map((item) => (
          <View key={item.id} style={styles.snackCard}>
            <View style={styles.snackInfo}>
              <View style={styles.snackTopRow}>
                <Text style={styles.snackName}>{item.name}</Text>
                <View style={styles.wifiBadge}>
                  <Zap color={colors.primary.DEFAULT} size={12} />
                  <Text style={styles.wifiBadgeText}>{item.wifi}</Text>
                </View>
              </View>
              <Text style={styles.snackDesc}>{item.desc}</Text>
              <Text style={styles.snackPrice}>{item.price}</Text>
            </View>
            <TouchableOpacity
              style={styles.snackOrderButton}
              onPress={() => handleOrderSnack(item.name, item.id, item.wifi)}
            >
              <Text style={styles.snackOrderButtonText}>Order</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Manual Voucher Code Redemption */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Have a Receipt Code?</Text>
        <TextInput
          style={[styles.input, styles.codeInput]}
          placeholder="ENTER VOUCHER CODE (e.g. FOOD-98A1B2)"
          placeholderTextColor={colors.neutral.gray500}
          autoCapitalize="characters"
          value={voucherCodeInput}
          onChangeText={setVoucherCodeInput}
        />
        <TouchableOpacity style={styles.secondaryButton} onPress={handleRedeemCode} disabled={loading}>
          <Text style={styles.secondaryButtonText}>Authorize Device</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  hero: {
    padding: 24,
    backgroundColor: colors.secondary.DEFAULT,
  },
  heroTagRow: {
    flexDirection: "row",
    marginBottom: 10,
  },
  badgeLive: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 135, 81, 0.2)",
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  badgeLiveText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray200,
    lineHeight: 18,
  },
  sessionCard: {
    margin: 16,
    padding: 16,
    backgroundColor: colors.secondary.dark,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.primary.DEFAULT,
  },
  sessionHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  sessionIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionStatusLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.primary.light,
    letterSpacing: 0.8,
  },
  sessionTimeText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginTop: 2,
  },
  sessionVoucherText: {
    fontSize: 11,
    color: colors.neutral.gray200,
    marginTop: 2,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 4,
    marginBottom: 12,
    lineHeight: 16,
  },
  actionCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 12,
  },
  actionCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  actionTextWrapper: {
    flex: 1,
  },
  pillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  pillText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.neutral.gray500,
  },
  pillHighlight: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    backgroundColor: "rgba(0, 135, 81, 0.1)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pillOrangeHighlight: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.tertiary.DEFAULT,
    backgroundColor: "rgba(249, 115, 22, 0.1)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.dark,
  },
  actionDesc: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 2,
    lineHeight: 16,
  },
  input: {
    backgroundColor: colors.neutral.gray100,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.neutral.gray900,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 10,
  },
  codeInput: {
    fontWeight: "bold",
    textAlign: "center",
    letterSpacing: 1.5,
  },
  primaryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  orangeButton: {
    backgroundColor: colors.tertiary.DEFAULT,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  buttonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  secondaryButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  zeroRatedBanner: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 135, 81, 0.08)",
    borderWidth: 1,
    borderColor: colors.primary.light,
    borderRadius: 14,
    padding: 16,
    gap: 12,
    alignItems: "center",
  },
  zeroRatedTextWrapper: {
    flex: 1,
  },
  zeroRatedTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.primary.dark,
  },
  zeroRatedDesc: {
    fontSize: 12,
    color: colors.neutral.gray900,
    marginTop: 2,
    lineHeight: 16,
  },
  snackCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 8,
  },
  snackInfo: {
    flex: 1,
  },
  snackTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  snackName: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.secondary.dark,
  },
  wifiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(0, 135, 81, 0.1)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  wifiBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  snackDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  snackPrice: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.tertiary.DEFAULT,
    marginTop: 4,
  },
  snackOrderButton: {
    backgroundColor: colors.secondary.light,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  snackOrderButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
});
