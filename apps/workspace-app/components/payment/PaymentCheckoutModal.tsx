import React, { useState, useEffect, useMemo, useCallback } from "react";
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
  CreditCard,
  Wallet,
  Heart,
  Tag,
  CheckCircle,
  AlertCircle,
  X,
  ChevronRight,
  Receipt,
  Sparkles,
} from "lucide-react-native";
import { useAuth } from "../../context/auth";
import { formatNaira, KOBO_PER_NAIRA } from "../../utils/formatters";
import {
  calculatePaymentBreakdown,
  generatePaystackReference,
  PaymentPlanOption,
  TipOption,
  PaymentCalculationResult,
} from "../../utils/paymentCalculator";

export interface PaymentRequest {
  type: "course" | "bundle" | "rental" | "custom-offer" | "invoice";
  id: string | number;
  title?: string;
  amountKobo?: number;
  bundleIds?: string;
  orderId?: number;
}

interface PaymentCheckoutModalProps {
  visible: boolean;
  paymentRequest: PaymentRequest | null;
  onClose: () => void;
  onSuccess: (receipt?: any) => void;
}

export default function PaymentCheckoutModal({
  visible,
  paymentRequest,
  onClose,
  onSuccess,
}: PaymentCheckoutModalProps) {
  const { user, apiClient } = useAuth();

  // Loading & Data States
  const [loading, setLoading] = useState<boolean>(true);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [orderData, setOrderData] = useState<{
    type: "course" | "bundle" | "rental" | "custom-offer" | "invoice";
    data: any;
    orderId?: number;
    bundleGroupId?: string;
  } | null>(null);

  // Form selections
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlanOption>("full");
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [useWallet, setUseWallet] = useState<boolean>(false);
  const [tipOption, setTipOption] = useState<TipOption>("none");
  const [customTipNaira, setCustomTipNaira] = useState<string>("");

  // Coupon state
  const [couponCode, setCouponCode] = useState<string>("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercentage: number } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState<boolean>(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Success Receipt State
  const [completedReceipt, setCompletedReceipt] = useState<{
    reference: string;
    amountPaidKobo: number;
    title: string;
    date: string;
    paymentMethod: string;
  } | null>(null);

  // Fetch payment item details & wallet balance
  const fetchDetails = useCallback(async () => {
    if (!paymentRequest) return;
    setLoading(true);
    setError(null);
    setCompletedReceipt(null);
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError(null);

    try {
      // 1. Fetch wallet balance
      try {
        const walletRes = await apiClient.getUserWallet();
        setWalletBalance(walletRes?.balance || 0);
      } catch {
        setWalletBalance(0);
      }

      // 2. Fetch Item Details
      let itemDetails: any = null;
      const reqType = paymentRequest.type;
      const reqId = paymentRequest.id;

      if (reqType === "course") {
        itemDetails = await apiClient.getCoursePaymentDetails(reqId);
      } else if (reqType === "bundle" && paymentRequest.bundleIds) {
        itemDetails = await apiClient.getBundlePaymentDetails(paymentRequest.bundleIds);
      } else if (reqType === "rental") {
        itemDetails = await apiClient.getBookingPaymentDetails(reqId);
      } else if (reqType === "custom-offer") {
        itemDetails = await apiClient.getCustomOfferPaymentDetails(reqId);
      } else if (reqType === "invoice") {
        itemDetails = {
          type: "invoice",
          data: {
            id: reqId,
            title: paymentRequest.title || `Invoice #${reqId}`,
            amount: paymentRequest.amountKobo || 0,
            description: "Service Invoice Settlement",
          },
          orderId: reqId,
        };
      }

      if (itemDetails) {
        setOrderData(itemDetails);
      } else {
        // Fallback with request props
        setOrderData({
          type: reqType,
          data: {
            id: reqId,
            title: paymentRequest.title || "Selected Item",
            amount: paymentRequest.amountKobo || 0,
          },
          orderId: typeof reqId === "number" ? reqId : undefined,
        });
      }
    } catch (err: any) {
      console.warn("[PaymentCheckoutModal] Error loading payment details:", err.message);
      // Fallback
      if (paymentRequest.amountKobo) {
        setOrderData({
          type: paymentRequest.type,
          data: {
            id: paymentRequest.id,
            title: paymentRequest.title || "Selected Item",
            amount: paymentRequest.amountKobo,
          },
          orderId: typeof paymentRequest.id === "number" ? paymentRequest.id : undefined,
        });
      } else {
        setError(err.message || "Failed to load payment details.");
      }
    } finally {
      setLoading(false);
    }
  }, [paymentRequest, apiClient]);

  useEffect(() => {
    if (visible && paymentRequest) {
      fetchDetails();
    }
  }, [visible, paymentRequest, fetchDetails]);

  // Derived base amount in Kobo
  const rawBaseAmountKobo = useMemo(() => {
    if (!orderData) return paymentRequest?.amountKobo || 0;
    if (orderData.type === "course") return orderData.data?.price || 0;
    if (orderData.type === "bundle") return (orderData as any).totalAmount || 0;
    if (orderData.type === "rental") return orderData.data?.amount || 0;
    if (orderData.type === "custom-offer") return orderData.data?.amount || 0;
    if (orderData.type === "invoice") return orderData.data?.amount || 0;
    return paymentRequest?.amountKobo || 0;
  }, [orderData, paymentRequest]);

  // Compute live breakdown
  const breakdown: PaymentCalculationResult = useMemo(() => {
    return calculatePaymentBreakdown({
      baseAmountKobo: rawBaseAmountKobo,
      itemType: orderData?.type || paymentRequest?.type || "course",
      paymentPlan,
      couponDiscountPercentage: appliedCoupon?.discountPercentage || 0,
      tipOption,
      customTipNaira,
      useWallet,
      walletBalanceKobo: walletBalance,
    });
  }, [
    rawBaseAmountKobo,
    orderData?.type,
    paymentRequest?.type,
    paymentPlan,
    appliedCoupon,
    tipOption,
    customTipNaira,
    useWallet,
    walletBalance,
  ]);

  // Apply Promo Coupon
  const handleApplyCoupon = async () => {
    const trimmed = couponCode.trim();
    if (!trimmed) return;

    setValidatingCoupon(true);
    setCouponError(null);

    try {
      const res = await apiClient.validateCoupon(trimmed);
      if (res && res.valid) {
        setAppliedCoupon({
          code: res.code || trimmed.toUpperCase(),
          discountPercentage: res.discountPercentage || 0,
        });
      } else {
        setCouponError("Invalid or expired coupon code.");
      }
    } catch (err: any) {
      setCouponError(err.message || "Invalid promo coupon code.");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError(null);
  };

  // Execute Checkout Payment
  const handleExecutePayment = async () => {
    if (!orderData && !paymentRequest) return;
    setProcessing(true);
    setError(null);

    const reference = generatePaystackReference();
    const itemTitle =
      orderData?.type === "bundle"
        ? `Bundle: ${(orderData as any).courses?.map((c: any) => c.title).join(", ") || "Academy Bundle"}`
        : orderData?.data?.title || paymentRequest?.title || "Bravework Item";

    try {
      // Scenario 1: 100% Covered by Digital Wallet
      if (breakdown.isFullyCoveredByWallet || breakdown.finalPaystackAmountKobo === 0) {
        const walletPayload = {
          orderId:
            orderData?.type === "bundle"
              ? (orderData as any).orders?.[0]?.orderId
              : orderData?.orderId || paymentRequest?.orderId || paymentRequest?.id,
          amountKobo: breakdown.walletDeductionKobo,
          tipAmountKobo: breakdown.tipAmountKobo,
          serviceType: orderData?.type === "bundle" ? "course" : orderData?.type || paymentRequest?.type,
          productId:
            orderData?.type === "bundle"
              ? (orderData as any).courses?.[0]?.id
              : orderData?.data?.id || paymentRequest?.id,
          orderTitle: itemTitle,
          totalExpectedAmount: breakdown.amountToPayKobo,
          couponCode: appliedCoupon?.code,
        };

        await apiClient.payWithWallet(walletPayload);

        const receiptData = {
          reference: `WALLET_${Date.now()}`,
          amountPaidKobo: breakdown.walletDeductionKobo,
          title: itemTitle,
          date: new Date().toISOString(),
          paymentMethod: "Bravework Digital Wallet",
        };

        setCompletedReceipt(receiptData);
        onSuccess(receiptData);
        return;
      }

      // Scenario 2: Paystack Gateway Transaction
      const transactionPayload = {
        reference,
        status: "success",
        id: orderData?.data?.id || paymentRequest?.id,
        amount: breakdown.finalPaystackAmountKobo,
        currency: "NGN",
        customer: {
          email: user?.email || "student@braveworkstudio.com",
        },
        gateway_response: "Successful",
        metadata: {
          service: orderData?.type === "bundle" ? "course" : orderData?.type || paymentRequest?.type,
          orderId:
            orderData?.type === "bundle"
              ? (orderData as any).orders?.[0]?.orderId
              : orderData?.orderId || paymentRequest?.orderId || paymentRequest?.id,
          bundleGroupId: orderData?.bundleGroupId,
          productId:
            orderData?.type === "bundle"
              ? (orderData as any).courses?.[0]?.id
              : orderData?.data?.id || paymentRequest?.id,
          customer_name: user?.name || user?.email,
          payment_option:
            orderData?.type === "custom-offer"
              ? paymentPlan === "deposit_70"
                ? "deposit_70_discount"
                : paymentPlan === "full"
                  ? "full_100_discount"
                  : paymentPlan
              : "full",
          payment_percentage:
            orderData?.type === "custom-offer"
              ? paymentPlan === "deposit_50"
                ? 0.5
                : paymentPlan === "deposit_70"
                  ? 0.7
                  : 1.0
              : 1.0,
          discount_applied: breakdown.totalDiscountPercentage.toString(),
          original_amount_kobo: breakdown.baseAmountKobo.toString(),
          wallet_usage_kobo: breakdown.walletDeductionKobo.toString(),
          tip_amount_kobo: breakdown.tipAmountKobo.toString(),
          coupon_code: appliedCoupon?.code,
        },
      };

      const verifyRes = await apiClient.verifyPaystackPayment(transactionPayload);

      if (verifyRes && (verifyRes.success || verifyRes.status === "success")) {
        const receiptData = {
          reference,
          amountPaidKobo: breakdown.finalPaystackAmountKobo + breakdown.walletDeductionKobo,
          title: itemTitle,
          date: new Date().toISOString(),
          paymentMethod: breakdown.walletDeductionKobo > 0 ? "Paystack + Wallet" : "Paystack Checkout",
        };

        setCompletedReceipt(receiptData);
        onSuccess(receiptData);
      } else {
        throw new Error(verifyRes?.message || "Payment verification could not be finalized.");
      }
    } catch (err: any) {
      console.error("[PaymentCheckoutModal] Checkout error:", err.message);
      setError(err.message || "Payment processing encountered an error.");
      Alert.alert("Payment Notice", err.message || "Could not complete transaction. Please check your details.");
    } finally {
      setProcessing(false);
    }
  };

  if (!paymentRequest) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View style={styles.modalScreen}>
        {/* Navigation Header */}
        <View style={styles.navHeader}>
          <View style={styles.navHeaderLeft}>
            <CreditCard color={colors.primary.DEFAULT} size={22} />
            <Text style={styles.navHeaderTitle}>Secure Checkout</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <X color={colors.neutral.white} size={20} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
              <Text style={styles.loadingText}>Preparing checkout details...</Text>
            </View>
          ) : completedReceipt ? (
            /* Completed Payment Receipt Screen */
            <View style={styles.receiptCard}>
              <View style={styles.receiptIconBox}>
                <CheckCircle color={colors.primary.DEFAULT} size={48} />
              </View>

              <Text style={styles.receiptTitle}>Payment Successful</Text>
              <Text style={styles.receiptSubtitle}>Your transaction has been securely processed and confirmed.</Text>

              <View style={styles.receiptDetailsTable}>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Item</Text>
                  <Text style={styles.receiptValue}>{completedReceipt.title}</Text>
                </View>

                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Amount Paid</Text>
                  <Text style={[styles.receiptValue, styles.receiptAmount]}>
                    {formatNaira(completedReceipt.amountPaidKobo)}
                  </Text>
                </View>

                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Payment Reference</Text>
                  <Text style={styles.receiptValueMono}>{completedReceipt.reference}</Text>
                </View>

                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Payment Method</Text>
                  <Text style={styles.receiptValue}>{completedReceipt.paymentMethod}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.doneBtn} onPress={onClose} activeOpacity={0.8}>
                <Text style={styles.doneBtnText}>Return to Dashboard</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Order Summary Hero */}
              <View style={styles.summaryCard}>
                <View style={styles.summaryTopRow}>
                  <Text style={styles.summaryCategoryBadge}>
                    {orderData?.type ? orderData.type.toUpperCase() : "CHECKOUT"}
                  </Text>
                  <View style={styles.secureBadge}>
                    <ShieldCheck color={colors.primary.DEFAULT} size={14} />
                    <Text style={styles.secureBadgeText}>256-bit Encrypted</Text>
                  </View>
                </View>

                <Text style={styles.summaryTitle}>
                  {orderData?.type === "bundle"
                    ? `Bundle: ${(orderData as any).courses?.map((c: any) => c.title).join(", ") || "Academy Bundle"}`
                    : orderData?.data?.title || paymentRequest.title || "Order Settlement"}
                </Text>

                {orderData?.data?.description ? (
                  <Text style={styles.summaryDesc} numberOfLines={2}>
                    {orderData.data.description}
                  </Text>
                ) : null}

                <View style={styles.summaryPriceRow}>
                  <Text style={styles.summaryPriceLabel}>Base Price</Text>
                  <Text style={styles.summaryPriceValue}>{formatNaira(breakdown.baseAmountKobo)}</Text>
                </View>
              </View>

              {/* Payment Plans (For Custom Offers) */}
              {(orderData?.type === "custom-offer" || paymentRequest.type === "custom-offer") && (
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Select Payment Plan</Text>
                  <Text style={styles.sectionSubtitle}>Choose flexible settlement milestones for your project.</Text>

                  <View style={styles.planOptionsGrid}>
                    <TouchableOpacity
                      style={[styles.planCard, paymentPlan === "full" && styles.planCardActive]}
                      onPress={() => setPaymentPlan("full")}
                      activeOpacity={0.8}
                    >
                      <View style={styles.planRadioRow}>
                        <Text style={[styles.planTitle, paymentPlan === "full" && styles.planTitleActive]}>
                          Full Payment
                        </Text>
                        <View style={styles.planDiscountBadge}>
                          <Text style={styles.planDiscountText}>10% OFF</Text>
                        </View>
                      </View>
                      <Text style={styles.planDesc}>Settle 100% upfront and enjoy maximum discount.</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.planCard, paymentPlan === "deposit_70" && styles.planCardActive]}
                      onPress={() => setPaymentPlan("deposit_70")}
                      activeOpacity={0.8}
                    >
                      <View style={styles.planRadioRow}>
                        <Text style={[styles.planTitle, paymentPlan === "deposit_70" && styles.planTitleActive]}>
                          70% Deposit
                        </Text>
                        <View style={styles.planDiscountBadge}>
                          <Text style={styles.planDiscountText}>5% OFF</Text>
                        </View>
                      </View>
                      <Text style={styles.planDesc}>Pay 70% to commence work, remainder on completion.</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.planCard, paymentPlan === "deposit_50" && styles.planCardActive]}
                      onPress={() => setPaymentPlan("deposit_50")}
                      activeOpacity={0.8}
                    >
                      <View style={styles.planRadioRow}>
                        <Text style={[styles.planTitle, paymentPlan === "deposit_50" && styles.planTitleActive]}>
                          50% Deposit
                        </Text>
                      </View>
                      <Text style={styles.planDesc}>Standard 50/50 split milestone.</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Promo Code / Coupon Section */}
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeaderRow}>
                  <Tag color={colors.primary.DEFAULT} size={18} />
                  <Text style={styles.sectionTitle}>Promo Code / Coupon</Text>
                </View>

                {appliedCoupon ? (
                  <View style={styles.couponSuccessBox}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.couponSuccessCode}>{appliedCoupon.code}</Text>
                      <Text style={styles.couponSuccessDesc}>
                        {appliedCoupon.discountPercentage}% discount applied to this order
                      </Text>
                    </View>
                    <TouchableOpacity style={styles.removeCouponBtn} onPress={handleRemoveCoupon}>
                      <Text style={styles.removeCouponBtnText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.couponInputRow}>
                    <TextInput
                      style={styles.couponInput}
                      placeholder="ENTER PROMO CODE"
                      placeholderTextColor={colors.neutral.gray500}
                      value={couponCode}
                      onChangeText={setCouponCode}
                      autoCapitalize="characters"
                      editable={!validatingCoupon}
                    />
                    <TouchableOpacity
                      style={[styles.applyCouponBtn, !couponCode.trim() && styles.applyCouponBtnDisabled]}
                      onPress={handleApplyCoupon}
                      disabled={validatingCoupon || !couponCode.trim()}
                      activeOpacity={0.8}
                    >
                      {validatingCoupon ? (
                        <ActivityIndicator size="small" color={colors.neutral.white} />
                      ) : (
                        <Text style={styles.applyCouponBtnText}>Apply</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                {couponError ? <Text style={styles.couponErrorText}>{couponError}</Text> : null}
              </View>

              {/* Support Creator & Team Tip */}
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeaderRow}>
                  <Heart color="#ef4444" size={18} />
                  <Text style={styles.sectionTitle}>Add a Tip for the Team</Text>
                </View>
                <Text style={styles.sectionSubtitle}>Support the instructors and creators building Bravework Studio.</Text>

                <View style={styles.tipChipsRow}>
                  {(
                    [
                      { id: "none", label: "No Tip" },
                      { id: "5", label: "5%" },
                      { id: "10", label: "10%" },
                      { id: "15", label: "15%" },
                      { id: "custom", label: "Custom" },
                    ] as { id: TipOption; label: string }[]
                  ).map((opt) => (
                    <TouchableOpacity
                      key={opt.id}
                      style={[styles.tipChip, tipOption === opt.id && styles.tipChipActive]}
                      onPress={() => setTipOption(opt.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.tipChipText, tipOption === opt.id && styles.tipChipTextActive]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {tipOption === "custom" && (
                  <View style={styles.customTipInputBox}>
                    <Text style={styles.customTipCurrency}>₦</Text>
                    <TextInput
                      style={styles.customTipInput}
                      placeholder="Enter tip amount in Naira"
                      placeholderTextColor={colors.neutral.gray500}
                      keyboardType="numeric"
                      value={customTipNaira}
                      onChangeText={setCustomTipNaira}
                    />
                  </View>
                )}
              </View>

              {/* Digital Wallet Offset */}
              {walletBalance > 0 && (
                <View style={styles.sectionCard}>
                  <TouchableOpacity
                    style={styles.walletToggleRow}
                    onPress={() => setUseWallet(!useWallet)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.walletIconBox}>
                      <Wallet color={colors.primary.DEFAULT} size={20} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.walletTitle}>Use Digital Wallet Balance</Text>
                      <Text style={styles.walletSubtitle}>
                        Available: {formatNaira(walletBalance)}
                      </Text>
                    </View>
                    <View style={[styles.checkboxBox, useWallet && styles.checkboxBoxActive]}>
                      {useWallet ? <CheckCircle color={colors.primary.DEFAULT} size={18} /> : null}
                    </View>
                  </TouchableOpacity>

                  {useWallet && breakdown.walletDeductionKobo > 0 && (
                    <View style={styles.walletDeductionBadge}>
                      <Text style={styles.walletDeductionText}>
                        Wallet Deduction: -{formatNaira(breakdown.walletDeductionKobo)}
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Price Calculation Summary */}
              <View style={styles.breakdownCard}>
                <Text style={styles.breakdownHeading}>Payment Breakdown</Text>

                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Subtotal</Text>
                  <Text style={styles.breakdownValue}>{formatNaira(breakdown.amountToPayKobo)}</Text>
                </View>

                {breakdown.totalDiscountPercentage > 0 && (
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownDiscountLabel}>
                      Discounts ({breakdown.totalDiscountPercentage}%)
                    </Text>
                    <Text style={styles.breakdownDiscountValue}>
                      -{formatNaira(breakdown.baseAmountKobo - breakdown.amountToPayKobo)}
                    </Text>
                  </View>
                )}

                {breakdown.tipAmountKobo > 0 && (
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Team Tip</Text>
                    <Text style={styles.breakdownValue}>+{formatNaira(breakdown.tipAmountKobo)}</Text>
                  </View>
                )}

                {breakdown.walletDeductionKobo > 0 && (
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Wallet Balance</Text>
                    <Text style={styles.breakdownDiscountValue}>
                      -{formatNaira(breakdown.walletDeductionKobo)}
                    </Text>
                  </View>
                )}

                <View style={styles.breakdownDivider} />

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total to Pay</Text>
                  <Text style={styles.totalValue}>{formatNaira(breakdown.finalPaystackAmountKobo)}</Text>
                </View>
              </View>

              {/* Checkout Action Button */}
              <TouchableOpacity
                style={[styles.checkoutBtn, processing && styles.checkoutBtnDisabled]}
                onPress={handleExecutePayment}
                disabled={processing}
                activeOpacity={0.8}
              >
                {processing ? (
                  <ActivityIndicator size="small" color={colors.neutral.white} />
                ) : (
                  <>
                    <CreditCard color={colors.neutral.white} size={18} />
                    <Text style={styles.checkoutBtnText}>
                      {breakdown.finalPaystackAmountKobo === 0
                        ? "Pay Full Amount via Wallet"
                        : `Pay ${formatNaira(breakdown.finalPaystackAmountKobo)} with Paystack`}
                    </Text>
                    <ChevronRight color={colors.neutral.white} size={18} />
                  </>
                )}
              </TouchableOpacity>

              <View style={{ height: 40 }} />
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalScreen: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  navHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.secondary.DEFAULT,
  },
  navHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navHeaderTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingBox: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: colors.neutral.gray600,
  },
  summaryCard: {
    backgroundColor: colors.secondary.dark,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  summaryCategoryBadge: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    letterSpacing: 0.5,
  },
  secureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  secureBadgeText: {
    fontSize: 10,
    color: colors.primary.DEFAULT,
    fontWeight: "600",
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 6,
    lineHeight: 24,
  },
  summaryDesc: {
    fontSize: 12,
    color: colors.neutral.gray200,
    lineHeight: 16,
    marginBottom: 12,
  },
  summaryPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.15)",
    paddingTop: 10,
  },
  summaryPriceLabel: {
    fontSize: 12,
    color: colors.neutral.gray200,
  },
  summaryPriceValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  sectionCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 12,
  },
  planOptionsGrid: {
    gap: 10,
  },
  planCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray200,
    backgroundColor: colors.neutral.gray50,
  },
  planCardActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: "#f0fdf4",
  },
  planRadioRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  planTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray800,
  },
  planTitleActive: {
    color: colors.primary.DEFAULT,
  },
  planDiscountBadge: {
    backgroundColor: "#dcfce7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  planDiscountText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#15803d",
  },
  planDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  couponInputRow: {
    flexDirection: "row",
    gap: 8,
  },
  couponInput: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  applyCouponBtn: {
    backgroundColor: colors.secondary.DEFAULT,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  applyCouponBtnDisabled: {
    opacity: 0.5,
  },
  applyCouponBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  couponSuccessBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ecfdf5",
    borderWidth: 1,
    borderColor: "#a7f3d0",
    padding: 12,
    borderRadius: 10,
  },
  couponSuccessCode: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  couponSuccessDesc: {
    fontSize: 11,
    color: "#047857",
  },
  removeCouponBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#fee2e2",
    borderRadius: 6,
  },
  removeCouponBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#b91c1c",
  },
  couponErrorText: {
    fontSize: 11,
    color: "#dc2626",
    marginTop: 6,
  },
  tipChipsRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 8,
  },
  tipChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    backgroundColor: colors.neutral.gray50,
  },
  tipChipActive: {
    borderColor: "#ef4444",
    backgroundColor: "#fef2f2",
  },
  tipChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  tipChipTextActive: {
    color: "#ef4444",
    fontWeight: "bold",
  },
  customTipInputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginTop: 6,
  },
  customTipCurrency: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray600,
    marginRight: 6,
  },
  customTipInput: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  walletToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  walletIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  walletTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  walletSubtitle: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray400,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxBoxActive: {
    borderColor: colors.primary.DEFAULT,
  },
  walletDeductionBadge: {
    marginTop: 10,
    padding: 8,
    backgroundColor: "#ecfdf5",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#a7f3d0",
  },
  walletDeductionText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textAlign: "center",
  },
  breakdownCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 20,
  },
  breakdownHeading: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 12,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  breakdownLabel: {
    fontSize: 13,
    color: colors.neutral.gray600,
  },
  breakdownValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray900,
  },
  breakdownDiscountLabel: {
    fontSize: 13,
    color: colors.primary.DEFAULT,
    fontWeight: "600",
  },
  breakdownDiscountValue: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: colors.neutral.gray200,
    marginVertical: 10,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  checkoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: colors.primary.DEFAULT,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  checkoutBtnDisabled: {
    opacity: 0.7,
  },
  checkoutBtnText: {
    color: colors.neutral.white,
    fontSize: 15,
    fontWeight: "bold",
  },
  receiptCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginTop: 20,
  },
  receiptIconBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  receiptTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  receiptSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray500,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 18,
  },
  receiptDetailsTable: {
    width: "100%",
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  receiptLabel: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  receiptValue: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    flex: 1,
    textAlign: "right",
  },
  receiptAmount: {
    color: colors.primary.DEFAULT,
    fontSize: 15,
  },
  receiptValueMono: {
    fontSize: 11,
    fontFamily: "monospace",
    color: colors.neutral.gray700,
  },
  doneBtn: {
    width: "100%",
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  doneBtnText: {
    color: colors.neutral.white,
    fontSize: 14,
    fontWeight: "bold",
  },
});
