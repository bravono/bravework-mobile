import { KOBO_PER_NAIRA } from "./formatters";

export type PaymentPlanOption = "full" | "deposit_50" | "deposit_70";
export type TipOption = "none" | "5" | "10" | "15" | "custom";

export interface PaymentCalculationInput {
  baseAmountKobo: number;
  itemType: "course" | "custom-offer" | "rental" | "bundle" | "invoice";
  paymentPlan?: PaymentPlanOption;
  couponDiscountPercentage?: number;
  tipOption?: TipOption;
  customTipNaira?: string | number;
  useWallet?: boolean;
  walletBalanceKobo?: number;
}

export interface PaymentCalculationResult {
  baseAmountKobo: number;
  amountToPayKobo: number;
  planDiscountPercentage: number;
  couponDiscountPercentage: number;
  totalDiscountPercentage: number;
  tipAmountKobo: number;
  totalWithTipKobo: number;
  walletDeductionKobo: number;
  finalPaystackAmountKobo: number;
  isFullyCoveredByWallet: boolean;
}

/**
 * Calculates payment breakdown including plans, coupons, tips, and wallet offsets.
 */
export function calculatePaymentBreakdown(input: PaymentCalculationInput): PaymentCalculationResult {
  const baseAmount = Math.max(0, Math.round(input.baseAmountKobo || 0));
  let amountToPay = baseAmount;
  let planDiscount = 0;

  // 1. Payment Plan for Custom Offers
  if (input.itemType === "custom-offer") {
    switch (input.paymentPlan) {
      case "deposit_50":
        amountToPay = Math.round(baseAmount * 0.5);
        planDiscount = 0;
        break;
      case "deposit_70":
        amountToPay = Math.round(baseAmount * 0.7 * 0.95); // 5% discount on 70%
        planDiscount = 5;
        break;
      case "full":
      default:
        amountToPay = Math.round(baseAmount * 0.9); // 10% discount for full payment
        planDiscount = 10;
        break;
    }
  }

  // 2. Coupon Discount
  const couponDiscount = Math.min(Math.max(input.couponDiscountPercentage || 0, 0), 100);
  if (couponDiscount > 0) {
    amountToPay = Math.round(amountToPay * (1 - couponDiscount / 100));
  }

  // 3. Tip Calculation
  let tipAmount = 0;
  if (input.tipOption === "5") {
    tipAmount = Math.round(amountToPay * 0.05);
  } else if (input.tipOption === "10") {
    tipAmount = Math.round(amountToPay * 0.1);
  } else if (input.tipOption === "15") {
    tipAmount = Math.round(amountToPay * 0.15);
  } else if (input.tipOption === "custom") {
    const parsedCustom = typeof input.customTipNaira === "number"
      ? input.customTipNaira
      : parseFloat(String(input.customTipNaira || "0"));
    if (!isNaN(parsedCustom) && parsedCustom > 0) {
      tipAmount = Math.round(parsedCustom * KOBO_PER_NAIRA);
    }
  }

  const totalWithTip = amountToPay + tipAmount;

  // 4. Wallet Offset Logic
  let walletDeduction = 0;
  let finalPaystackAmount = totalWithTip;

  if (input.useWallet && input.walletBalanceKobo && input.walletBalanceKobo > 0) {
    walletDeduction = Math.min(input.walletBalanceKobo, totalWithTip);
    finalPaystackAmount = Math.max(0, totalWithTip - walletDeduction);
  }

  return {
    baseAmountKobo: baseAmount,
    amountToPayKobo: amountToPay,
    planDiscountPercentage: planDiscount,
    couponDiscountPercentage: couponDiscount,
    totalDiscountPercentage: planDiscount + couponDiscount,
    tipAmountKobo: tipAmount,
    totalWithTipKobo: totalWithTip,
    walletDeductionKobo: walletDeduction,
    finalPaystackAmountKobo: finalPaystackAmount,
    isFullyCoveredByWallet: finalPaystackAmount === 0 && totalWithTip > 0,
  };
}

/**
 * Generates a standard unique Bravework transaction reference.
 */
export function generatePaystackReference(): string {
  const randomNum = Math.floor(Math.random() * 1000000000 + 1);
  return `BW_${randomNum}`;
}
