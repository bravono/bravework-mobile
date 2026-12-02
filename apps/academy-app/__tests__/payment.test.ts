import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculatePaymentBreakdown,
  generatePaystackReference,
} from "../utils/paymentCalculator";

describe("Payment Calculator & Checkout Logic Suite", () => {
  it("should calculate standard course payment without discounts or tips", () => {
    const res = calculatePaymentBreakdown({
      baseAmountKobo: 5000000, // 50,000 NGN
      itemType: "course",
    });

    assert.equal(res.baseAmountKobo, 5000000);
    assert.equal(res.amountToPayKobo, 5000000);
    assert.equal(res.planDiscountPercentage, 0);
    assert.equal(res.couponDiscountPercentage, 0);
    assert.equal(res.tipAmountKobo, 0);
    assert.equal(res.totalWithTipKobo, 5000000);
    assert.equal(res.walletDeductionKobo, 0);
    assert.equal(res.finalPaystackAmountKobo, 5000000);
    assert.equal(res.isFullyCoveredByWallet, false);
  });

  it("should apply Custom Offer payment plans accurately (Full, 70% Deposit, 50% Deposit)", () => {
    const base = 10000000; // 100,000 NGN

    // Full payment gives 10% discount
    const fullRes = calculatePaymentBreakdown({
      baseAmountKobo: base,
      itemType: "custom-offer",
      paymentPlan: "full",
    });
    assert.equal(fullRes.amountToPayKobo, 9000000); // 90,000 NGN
    assert.equal(fullRes.planDiscountPercentage, 10);

    // 70% deposit gives 5% discount on 70%
    const deposit70Res = calculatePaymentBreakdown({
      baseAmountKobo: base,
      itemType: "custom-offer",
      paymentPlan: "deposit_70",
    });
    assert.equal(deposit70Res.amountToPayKobo, 6650000); // 100k * 0.7 * 0.95 = 66,500 NGN
    assert.equal(deposit70Res.planDiscountPercentage, 5);

    // 50% deposit gives 50% amount with 0% discount
    const deposit50Res = calculatePaymentBreakdown({
      baseAmountKobo: base,
      itemType: "custom-offer",
      paymentPlan: "deposit_50",
    });
    assert.equal(deposit50Res.amountToPayKobo, 5000000); // 50,000 NGN
    assert.equal(deposit50Res.planDiscountPercentage, 0);
  });

  it("should apply promo coupon discounts accurately", () => {
    const res = calculatePaymentBreakdown({
      baseAmountKobo: 2000000, // 20,000 NGN
      itemType: "course",
      couponDiscountPercentage: 25,
    });

    assert.equal(res.couponDiscountPercentage, 25);
    assert.equal(res.amountToPayKobo, 1500000); // 15,000 NGN
    assert.equal(res.finalPaystackAmountKobo, 1500000);
  });

  it("should compute team tips correctly across percentage presets and custom amounts", () => {
    const base = 10000000; // 100,000 NGN

    const tip5Res = calculatePaymentBreakdown({
      baseAmountKobo: base,
      itemType: "rental",
      tipOption: "5",
    });
    assert.equal(tip5Res.tipAmountKobo, 500000); // 5,000 NGN
    assert.equal(tip5Res.totalWithTipKobo, 10500000);

    const tip10Res = calculatePaymentBreakdown({
      baseAmountKobo: base,
      itemType: "rental",
      tipOption: "10",
    });
    assert.equal(tip10Res.tipAmountKobo, 1000000); // 10,000 NGN

    const tip15Res = calculatePaymentBreakdown({
      baseAmountKobo: base,
      itemType: "rental",
      tipOption: "15",
    });
    assert.equal(tip15Res.tipAmountKobo, 1500000); // 15,000 NGN

    const customTipRes = calculatePaymentBreakdown({
      baseAmountKobo: base,
      itemType: "rental",
      tipOption: "custom",
      customTipNaira: 3500, // 3,500 NGN
    });
    assert.equal(customTipRes.tipAmountKobo, 350000); // 350,000 Kobo
    assert.equal(customTipRes.totalWithTipKobo, 10350000);
  });

  it("should handle partial and 100% digital wallet deductions", () => {
    // Partial wallet deduction
    const partialRes = calculatePaymentBreakdown({
      baseAmountKobo: 5000000, // 50,000 NGN
      itemType: "course",
      useWallet: true,
      walletBalanceKobo: 2000000, // 20,000 NGN
    });
    assert.equal(partialRes.walletDeductionKobo, 2000000);
    assert.equal(partialRes.finalPaystackAmountKobo, 3000000);
    assert.equal(partialRes.isFullyCoveredByWallet, false);

    // 100% full wallet deduction
    const fullRes = calculatePaymentBreakdown({
      baseAmountKobo: 5000000,
      itemType: "course",
      useWallet: true,
      walletBalanceKobo: 8000000, // 80,000 NGN balance covers full 50,000
    });
    assert.equal(fullRes.walletDeductionKobo, 5000000);
    assert.equal(fullRes.finalPaystackAmountKobo, 0);
    assert.equal(fullRes.isFullyCoveredByWallet, true);
  });

  it("should compute complex compound scenarios (Offer plan + Coupon + Tip + Wallet)", () => {
    const res = calculatePaymentBreakdown({
      baseAmountKobo: 20000000, // 200,000 NGN base
      itemType: "custom-offer",
      paymentPlan: "full", // 10% discount -> 180,000 NGN
      couponDiscountPercentage: 10, // 10% coupon on 180k -> 162,000 NGN
      tipOption: "5", // 5% tip on 162k -> 8,100 NGN -> totalWithTip = 170,100 NGN
      useWallet: true,
      walletBalanceKobo: 7010000, // 70,100 NGN from wallet
    });

    assert.equal(res.amountToPayKobo, 16200000);
    assert.equal(res.tipAmountKobo, 810000);
    assert.equal(res.totalWithTipKobo, 17010000);
    assert.equal(res.walletDeductionKobo, 7010000);
    assert.equal(res.finalPaystackAmountKobo, 10000000); // Exactly 100,000 NGN to pay on Paystack
  });

  it("generatePaystackReference: should produce unique references starting with BW_", () => {
    const ref1 = generatePaystackReference();
    const ref2 = generatePaystackReference();

    assert.match(ref1, /^BW_\d+$/);
    assert.match(ref2, /^BW_\d+$/);
    assert.notEqual(ref1, ref2);
  });
});
