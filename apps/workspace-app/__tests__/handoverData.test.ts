import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  STANDARD_PICKUP_CHECKLIST,
  STANDARD_RETURN_CHECKLIST,
  calculateEscrowBreakdown,
  validateHandoverChecklist,
  MIN_SECURITY_DEPOSIT_KOBO,
} from "../utils/handoverData";

describe("Hardware Rental Handover & Escrow Utilities", () => {
  describe("Checklist Templates", () => {
    it("should have standard pickup checklist with all mandatory items", () => {
      assert.equal(STANDARD_PICKUP_CHECKLIST.length, 5);
      STANDARD_PICKUP_CHECKLIST.forEach((item) => {
        assert.ok(item.id);
        assert.ok(item.title);
        assert.ok(item.description);
        assert.equal(item.mandatory, true);
      });
    });

    it("should have standard return checklist with all mandatory items", () => {
      assert.equal(STANDARD_RETURN_CHECKLIST.length, 4);
      STANDARD_RETURN_CHECKLIST.forEach((item) => {
        assert.ok(item.id);
        assert.ok(item.title);
        assert.ok(item.description);
        assert.equal(item.mandatory, true);
      });
    });
  });

  describe("calculateEscrowBreakdown", () => {
    it("should return zeros for zero or negative values", () => {
      const zeroResult = calculateEscrowBreakdown(0);
      assert.equal(zeroResult.totalPaidKobo, 0);
      assert.equal(zeroResult.baseRentalKobo, 0);
      assert.equal(zeroResult.securityDepositKobo, 0);
      assert.equal(zeroResult.platformFeeKobo, 0);
      assert.equal(zeroResult.ownerPayoutKobo, 0);

      const negativeResult = calculateEscrowBreakdown(-5000);
      assert.equal(negativeResult.totalPaidKobo, 0);
    });

    it("should calculate breakdown for a standard 100,000 NGN (10,000,000 kobo) rental", () => {
      const totalKobo = 10000000;
      const breakdown = calculateEscrowBreakdown(totalKobo);

      // 20% deposit = 2,000,000 kobo (20,000 NGN)
      assert.equal(breakdown.securityDepositKobo, 2000000);
      // Base rental = 10,000,000 - 2,000,000 = 8,000,000 kobo (80,000 NGN)
      assert.equal(breakdown.baseRentalKobo, 8000000);
      // 5% platform fee of base rental = 400,000 kobo (4,000 NGN)
      assert.equal(breakdown.platformFeeKobo, 400000);
      // Owner payout = 8,000,000 - 400,000 = 7,600,000 kobo (76,000 NGN)
      assert.equal(breakdown.ownerPayoutKobo, 7600000);
      assert.equal(breakdown.totalPaidKobo, totalKobo);
    });

    it("should enforce minimum security deposit threshold when 20% is below threshold", () => {
      // 30,000 NGN rental (3,000,000 kobo)
      // 20% = 600,000 kobo, which is < MIN_SECURITY_DEPOSIT_KOBO (1,000,000 kobo)
      // Max 40% cap = 1,200,000 kobo
      // Resulting deposit should be 1,000,000 kobo
      const totalKobo = 3000000;
      const breakdown = calculateEscrowBreakdown(totalKobo);

      assert.equal(breakdown.securityDepositKobo, MIN_SECURITY_DEPOSIT_KOBO);
      assert.equal(breakdown.baseRentalKobo, 2000000);
      assert.equal(breakdown.platformFeeKobo, 100000);
      assert.equal(breakdown.ownerPayoutKobo, 1900000);
    });

    it("should cap security deposit at 40% of total for very small rentals", () => {
      // 15,000 NGN rental (1,500,000 kobo)
      // 40% cap = 600,000 kobo
      const totalKobo = 1500000;
      const breakdown = calculateEscrowBreakdown(totalKobo);

      assert.equal(breakdown.securityDepositKobo, 600000);
      assert.equal(breakdown.baseRentalKobo, 900000);
    });
  });

  describe("validateHandoverChecklist", () => {
    it("should detect incomplete checklist when some items are missing", () => {
      const state = {
        power_boot: true,
        screen_display: true,
      };

      const result = validateHandoverChecklist(state, STANDARD_PICKUP_CHECKLIST);

      assert.equal(result.isComplete, false);
      assert.equal(result.completedCount, 2);
      assert.equal(result.totalCount, 5);
      assert.ok(result.pendingItems.includes("Chassis & Cosmetic Condition"));
      assert.ok(result.pendingItems.includes("Charging Cable & Ports"));
      assert.ok(result.pendingItems.includes("Specifications Match Listing"));
    });

    it("should validate successfully when all mandatory items are checked", () => {
      const state = {
        power_boot: true,
        screen_display: true,
        chassis_cosmetic: true,
        ports_accessories: true,
        specs_match: true,
      };

      const result = validateHandoverChecklist(state, STANDARD_PICKUP_CHECKLIST);

      assert.equal(result.isComplete, true);
      assert.equal(result.completedCount, 5);
      assert.equal(result.totalCount, 5);
      assert.equal(result.pendingItems.length, 0);
    });

    it("should validate standard return checklist correctly", () => {
      const state = {
        account_signout: true,
        hardware_integrity: true,
        accessories_returned: true,
        operating_state: true,
      };

      const result = validateHandoverChecklist(state, STANDARD_RETURN_CHECKLIST);

      assert.equal(result.isComplete, true);
      assert.equal(result.completedCount, 4);
      assert.equal(result.totalCount, 4);
      assert.equal(result.pendingItems.length, 0);
    });
  });
});