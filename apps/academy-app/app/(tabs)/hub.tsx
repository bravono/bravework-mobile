import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  normalizeWifiPass,
  type HubWifiPassRow,
} from "@bravework/api-client";
import { useAuth } from "../../context/auth";
import UserStatusBar from "../../components/common/UserStatusBar";
import OfflineBanner from "../../components/common/OfflineBanner";
import PaymentCheckoutModal, { PaymentRequest } from "../../components/payment/PaymentCheckoutModal";
import { offlineStorage, CACHE_KEYS } from "../../utils/offlineStorage";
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
  Sparkles,
  ShoppingBag,
  CreditCard,
  Layers,
  Plus,
  Pencil,
} from "lucide-react-native";
import { formatNaira } from "../../utils/formatters";
import {
  HubCategoryFilter,
  HubSnackItem,
  filterSnackMenu,
} from "../../utils/hubData";
import HubItemEditorModal, { HubEditorKind } from "../../components/hub/HubItemEditorModal";

export default function HubScreen() {
  const { apiClient, user } = useAuth();

  // Only admins may create or edit the lounge menu (refreshments and standalone
  // Wi-Fi passes). The backend enforces the same rule; this keeps the controls
  // out of the customer view.
  const isAdmin = Array.isArray(user?.roles)
    ? user.roles.some((r: string) => String(r).toLowerCase() === "admin")
    : false;

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [phoneInput, setPhoneInput] = useState(user?.phone || "");
  const [voucherCodeInput, setVoucherCodeInput] = useState("");
  const [activeSession, setActiveSession] = useState<{
    remainingMinutes: number;
    voucherCode: string;
    rateLimit: string;
  } | null>(null);

  const [downloadClaimed, setDownloadClaimed] = useState(false);
  const [contactClaimed, setContactClaimed] = useState(false);

  // Lounge Menu State (refreshments + standalone passes both come from the database)
  const [snackItems, setSnackItems] = useState<HubSnackItem[]>([]);
  const [wifiPasses, setWifiPasses] = useState<HubWifiPassRow[]>([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<HubCategoryFilter>("ALL");

  // Create / edit sheet for passes and refreshments
  const [editorKind, setEditorKind] = useState<HubEditorKind | null>(null);
  const [editorItem, setEditorItem] = useState<Record<string, any> | null>(null);

  // Payment Checkout State
  const [activePaymentRequest, setActivePaymentRequest] = useState<PaymentRequest | null>(null);
  const [pendingOrderItem, setPendingOrderItem] = useState<{ itemId?: number; isPass?: boolean; passId?: string } | null>(null);

  // Mock MAC for mobile device demo
  const [mockMac] = useState("BW:MO:BI:LE:44:88");

  const fetchSessionStatus = useCallback(async () => {
    try {
      const res = await apiClient.getWifiStatus(mockMac);
      if (res.active && res.session) {
        setActiveSession(res.session);
      }
    } catch {
      // Ignored
    }
  }, [apiClient, mockMac]);

  const [isOffline, setIsOffline] = useState(false);

  const fetchSnackItems = useCallback(async () => {
    try {
      const [snackRes, passRes] = await Promise.all([
        apiClient.getHubSnacks(),
        apiClient.getHubWifiPasses(),
      ]);

      const items = snackRes && Array.isArray(snackRes.items) ? snackRes.items : [];
      const passes = passRes && Array.isArray(passRes.passes) ? passRes.passes : [];
      offlineStorage.setCachedData(CACHE_KEYS.HUB_SNACKS, items);
      offlineStorage.setCachedData(CACHE_KEYS.HUB_WIFI_PASSES, passes);
      setSnackItems(items);
      setWifiPasses(passes.map(normalizeWifiPass));
      setIsOffline(false);
    } catch {
      const cachedSnacks = offlineStorage.getCachedData<HubSnackItem[]>(CACHE_KEYS.HUB_SNACKS, true);
      const cachedPasses = offlineStorage.getCachedData<any[]>(CACHE_KEYS.HUB_WIFI_PASSES, true);
      if (cachedSnacks && Array.isArray(cachedSnacks)) setSnackItems(cachedSnacks);
      if (cachedPasses && Array.isArray(cachedPasses)) setWifiPasses(cachedPasses.map(normalizeWifiPass));
      setIsOffline(true);
    } finally {
      setIsLoadingMenu(false);
    }
  }, [apiClient]);

  useEffect(() => {
    fetchSessionStatus();
    fetchSnackItems();
  }, [fetchSessionStatus, fetchSnackItems]);

  // Live session countdown timer (decrements remaining minutes every 60s)
  useEffect(() => {
    if (!activeSession || activeSession.remainingMinutes <= 0) return;

    const interval = setInterval(() => {
      setActiveSession((prev) => {
        if (!prev || prev.remainingMinutes <= 1) return null;
        return { ...prev, remainingMinutes: prev.remainingMinutes - 1 };
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [activeSession]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchSessionStatus(), fetchSnackItems()]);
    setRefreshing(false);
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
      Alert.alert("Welcome Bonus Claimed", res.message);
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
      Alert.alert("+30 Mins Bonus Added", res.message);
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
      Alert.alert("Device Connected", res.message);
      fetchSessionStatus();
    } catch (err: any) {
      Alert.alert("Redemption Failed", err.message || "Invalid or expired voucher.");
    } finally {
      setLoading(false);
    }
  };

  // Launch Checkout for Snack Item
  const handleInitiateSnackOrder = (item: HubSnackItem) => {
    setPendingOrderItem({ itemId: item.item_id, isPass: false });
    setActivePaymentRequest({
      type: "rental", // Standard instant product payment
      id: item.item_id,
      title: `${item.name} (+${item.wifi_minutes_reward} Mins Wi-Fi)`,
      amountKobo: item.price_kobo,
    });
  };

  // Launch Checkout for Standalone Wi-Fi Booster Pass
  const handleInitiatePassOrder = (pass: HubWifiPassRow) => {
    setPendingOrderItem({ passId: pass.id, isPass: true });
    setActivePaymentRequest({
      type: "rental",
      id: pass.id,
      title: `${pass.name} (${pass.durationMinutes} Mins Starlink Access)`,
      amountKobo: pass.priceKobo,
    });
  };

  const handlePaymentSuccess = async (receipt?: { reference?: string }) => {
    setActivePaymentRequest(null);
    setLoading(true);

    try {
      if (pendingOrderItem?.itemId) {
        const res = await apiClient.createHubOrder({
          items: [{ itemId: pendingOrderItem.itemId, quantity: 1 }],
          guestName: user?.name || "Lounge Guest",
          guestPhone: phoneInput || user?.phone,
          userId: user?.id,
          macAddress: mockMac,
        });

        Alert.alert("Order Placed", `${res.message}\n\nVoucher Code: ${res.voucherCode}`);
      } else if (pendingOrderItem?.passId) {
        // The pass is only issued once the server has verified the Paystack
        // reference it was paid with; the price comes from the database.
        const reference = receipt?.reference;
        if (!reference) {
          throw new Error("No payment reference was returned by checkout.");
        }

        const res = await apiClient.purchaseWifiPass({
          passId: pendingOrderItem.passId,
          reference,
          macAddress: mockMac,
          guestName: user?.name || "Lounge Guest",
          guestPhone: phoneInput || user?.phone,
        });

        Alert.alert("Pass Activated", res.message);
      }
      fetchSessionStatus();
    } catch (err: any) {
      Alert.alert("Activation Error", err.message || "Failed to finalize lounge order.");
    } finally {
      setPendingOrderItem(null);
      setLoading(false);
    }
  };

  const filteredSnacks = useMemo(() => {
    return filterSnackMenu(snackItems, activeCategory);
  }, [snackItems, activeCategory]);

  const openEditor = (kind: HubEditorKind, item: Record<string, any> | null) => {
    setEditorKind(kind);
    setEditorItem(item);
  };

  const handleSaveHubItem = async (values: Record<string, any>) => {
    const isEdit = editorKind === "pass" ? editorItem?.id !== undefined : editorItem?.item_id !== undefined;
    const label = editorKind === "pass" ? "Wi-Fi pass" : "Refreshment";

    if (editorKind === "pass") {
      if (editorItem?.id !== undefined) {
        await apiClient.updateHubWifiPass(editorItem.id, values);
      } else {
        await apiClient.createHubWifiPass(values);
      }
    } else if (editorKind === "refreshment") {
      if (editorItem?.item_id !== undefined) {
        await apiClient.updateHubSnack(editorItem.item_id, values);
      } else {
        await apiClient.createHubSnack(values);
      }
    }
    await fetchSnackItems();
    Alert.alert(`${label} ${isEdit ? "updated" : "created"}`, "The lounge menu is live for every customer.");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.neutral.gray50 }}>
      <UserStatusBar user={user} />
      <OfflineBanner isOffline={isOffline} onRetry={fetchSnackItems} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary.DEFAULT]} />}
      >
        {/* Hero Header */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Bravework Hub &amp; Lounge</Text>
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
                Students can watch all Academy course lessons inside the hub without consuming paid Wi-Fi minutes!
              </Text>
            </View>
          </View>
        </View>

        {/* Lounge Food & Drink Bar + Wi-Fi Boosters */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Lounge Menu &amp; Wi-Fi Boosters</Text>
            <Coffee color={colors.tertiary.DEFAULT} size={20} />
          </View>
          <Text style={styles.sectionSubtitle}>
            Order food or purchase high-speed Starlink Wi-Fi tokens directly in-app.
          </Text>

          {/* Menu Category Filter Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {[
              { id: "ALL", label: "All Items" },
              { id: "SNACKS", label: "Snacks" },
              { id: "BEVERAGES", label: "Beverages" },
              { id: "MEALS", label: "Meals" },
              { id: "BOOSTERS", label: "Wi-Fi Passes" },
            ].map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                  onPress={() => setActiveCategory(cat.id as HubCategoryFilter)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Standalone Wi-Fi Booster Passes */}
          {(activeCategory === "ALL" || activeCategory === "BOOSTERS") && (
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.groupHeading}>Standalone Starlink Wi-Fi Passes</Text>
              {isLoadingMenu ? (
                <ActivityIndicator color={colors.primary.DEFAULT} style={{ marginVertical: 16 }} />
              ) : wifiPasses.length === 0 ? (
                <View style={styles.emptyRow}>
                  <Text style={styles.emptyRowText}>
                    No Wi-Fi passes have been published yet. Create one below — it is saved to the database and
                    appears for every customer.
                  </Text>
                </View>
              ) : (
                wifiPasses.map((pass) => (
                  <View key={pass.id} style={styles.boosterCard}>
                    <View style={styles.boosterLeftCol}>
                      {pass.badge ? (
                        <View style={styles.boosterBadge}>
                          <Zap color={colors.primary.DEFAULT} size={12} />
                          <Text style={styles.boosterBadgeText}>{pass.badge}</Text>
                        </View>
                      ) : null}
                      <Text style={styles.boosterName}>{pass.name}</Text>
                      <Text style={styles.boosterDesc}>{pass.description}</Text>
                      <Text style={styles.boosterPrice}>
                        {formatNaira(pass.priceKobo)} • {pass.durationMinutes} mins
                      </Text>
                    </View>
                    <View style={styles.boosterActions}>
                      {isAdmin && (
                        <TouchableOpacity
                          style={styles.boosterEditBtn}
                          onPress={() =>
                            openEditor("pass", {
                              id: pass.id,
                              name: pass.name,
                              description: pass.description,
                              priceKobo: pass.priceKobo,
                              durationMinutes: pass.durationMinutes,
                              badge: pass.badge,
                              isAvailable: pass.isAvailable,
                            })
                          }
                          activeOpacity={0.85}
                        >
                          <Pencil color={colors.secondary.DEFAULT} size={13} />
                          <Text style={styles.boosterEditBtnText}>Edit</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        style={styles.boosterBuyBtn}
                        onPress={() => handleInitiatePassOrder(pass)}
                        activeOpacity={0.85}
                      >
                        <CreditCard color={colors.neutral.white} size={14} />
                        <Text style={styles.boosterBuyBtnText}>Buy Pass</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
              {isAdmin && (
                <TouchableOpacity
                  style={styles.addRowBtn}
                  onPress={() => openEditor("pass", null)}
                  activeOpacity={0.85}
                >
                  <Plus color={colors.primary.DEFAULT} size={15} />
                  <Text style={styles.addRowBtnText}>Create a standalone Wi-Fi pass</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Refreshment Snacks & Meals */}
          {activeCategory !== "BOOSTERS" && (
            <View>
              <Text style={styles.groupHeading}>Lounge Refreshments &amp; Snacks</Text>
              {filteredSnacks.length === 0 ? (
                <View style={styles.emptyRow}>
                  <Text style={styles.emptyRowText}>
                    No refreshments in this category yet. Add one and it is saved to the database.
                  </Text>
                </View>
              ) : (
                filteredSnacks.map((item) => (
                  <View key={item.item_id} style={styles.snackCard}>
                    <View style={styles.snackInfo}>
                      <View style={styles.snackTopRow}>
                        <Text style={styles.snackName}>{item.name}</Text>
                        <View style={styles.wifiBadge}>
                          <Zap color={colors.primary.DEFAULT} size={12} />
                          <Text style={styles.wifiBadgeText}>+{item.wifi_minutes_reward} Mins</Text>
                        </View>
                      </View>
                      <Text style={styles.snackDesc}>{item.description}</Text>
                      <Text style={styles.snackPrice}>{formatNaira(item.price_kobo)}</Text>
                    </View>
                    <View style={styles.snackActions}>
                      {isAdmin && (
                        <TouchableOpacity
                          style={styles.boosterEditBtn}
                          onPress={() => openEditor("refreshment", item as any)}
                          activeOpacity={0.85}
                        >
                          <Pencil color={colors.secondary.DEFAULT} size={13} />
                          <Text style={styles.boosterEditBtnText}>Edit</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        style={styles.snackOrderButton}
                        onPress={() => handleInitiateSnackOrder(item)}
                        activeOpacity={0.85}
                      >
                        <ShoppingBag color={colors.neutral.white} size={14} />
                        <Text style={styles.snackOrderButtonText}>Order</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
              {isAdmin && (
                <TouchableOpacity
                  style={styles.addRowBtn}
                  onPress={() => openEditor("refreshment", null)}
                  activeOpacity={0.85}
                >
                  <Plus color={colors.primary.DEFAULT} size={15} />
                  <Text style={styles.addRowBtnText}>Add a refreshment</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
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

      {/* Create / edit sheet for passes and refreshments */}
      {isAdmin && editorKind ? (
        <HubItemEditorModal
          visible={!!editorKind}
          kind={editorKind}
          item={editorItem}
          onClose={() => {
            setEditorKind(null);
            setEditorItem(null);
          }}
          onSubmit={handleSaveHubItem}
        />
      ) : null}

      {/* Payment Checkout Modal for Snacks and Boosters */}
      <PaymentCheckoutModal
        visible={!!activePaymentRequest}
        paymentRequest={activePaymentRequest}
        onClose={() => {
          setActivePaymentRequest(null);
          setPendingOrderItem(null);
        }}
        onSuccess={handlePaymentSuccess}
      />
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
  groupHeading: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    marginBottom: 8,
    marginTop: 4,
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
    gap: 12,
    marginBottom: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextWrapper: {
    flex: 1,
  },
  pillRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
  },
  pillText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.neutral.gray600,
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pillHighlight: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pillOrangeHighlight: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.tertiary.DEFAULT,
    backgroundColor: "#fff7ed",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  actionDesc: {
    fontSize: 12,
    color: colors.neutral.gray600,
    marginTop: 2,
    lineHeight: 16,
  },
  primaryButton: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  orangeButton: {
    backgroundColor: colors.tertiary.DEFAULT,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: colors.neutral.gray400,
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  buttonText: {
    color: colors.neutral.white,
    fontSize: 13,
    fontWeight: "bold",
  },
  input: {
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.neutral.gray900,
    marginBottom: 10,
  },
  codeInput: {
    letterSpacing: 2,
    fontWeight: "bold",
    textAlign: "center",
  },
  secondaryButton: {
    backgroundColor: colors.secondary.DEFAULT,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: colors.neutral.white,
    fontSize: 13,
    fontWeight: "bold",
  },
  zeroRatedBanner: {
    flexDirection: "row",
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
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
    color: "#1e3a8a",
  },
  zeroRatedDesc: {
    fontSize: 12,
    color: "#3b82f6",
    marginTop: 2,
    lineHeight: 16,
  },
  categoryScroll: {
    gap: 8,
    paddingBottom: 10,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
  },
  categoryChipActive: {
    backgroundColor: colors.secondary.DEFAULT,
    borderColor: colors.secondary.DEFAULT,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  categoryChipTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  boosterCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary.dark,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  boosterLeftCol: {
    flex: 1,
    marginRight: 10,
  },
  boosterBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0, 135, 81, 0.2)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  boosterBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.primary.light,
  },
  boosterName: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  boosterDesc: {
    fontSize: 11,
    color: colors.neutral.gray300,
    marginTop: 2,
    lineHeight: 14,
  },
  boosterPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    marginTop: 4,
  },
  boosterBuyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  boosterBuyBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  snackCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  snackInfo: {
    flex: 1,
    marginRight: 10,
  },
  snackTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  snackName: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    flex: 1,
  },
  wifiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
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
    color: colors.neutral.gray900,
    marginTop: 4,
  },
  boosterActions: {
    alignItems: "flex-end",
    gap: 6,
  },
  snackActions: {
    alignItems: "flex-end",
    gap: 6,
  },
  boosterEditBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    backgroundColor: colors.neutral.white,
  },
  boosterEditBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  addRowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.primary.DEFAULT,
    paddingVertical: 11,
    marginTop: 2,
    marginBottom: 8,
  },
  addRowBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  emptyRow: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  emptyRowText: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 18,
  },
  snackOrderButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.secondary.DEFAULT,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  snackOrderButtonText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
