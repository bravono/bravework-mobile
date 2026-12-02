import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  convertCurrency,
  formatCurrencySymbol,
  calculateDynamicScopeEstimate,
  COMPLEXITY_MULTIPLIERS,
  DEFAULT_EXCHANGE_RATES,
} from "../utils/studioCalculator";

describe("Studio Dynamic Scope Configurator & Currency Engine Suite", () => {
  describe("convertCurrency", () => {
    it("should return base amount for NGN target currency", () => {
      assert.equal(convertCurrency(300000, "NGN"), 300000);
      assert.equal(convertCurrency(1500000, "NGN"), 1500000);
    });

    it("should convert NGN to USD accurately using default rates", () => {
      // 1,500,000 NGN / 1500 = 1000 USD
      assert.equal(convertCurrency(1500000, "USD"), 1000);
      // 300,000 NGN / 1500 = 200 USD
      assert.equal(convertCurrency(300000, "USD"), 200);
    });

    it("should convert NGN to GBP and EUR using default rates", () => {
      // 1,500,000 NGN / 1500 * 0.79 = 790 GBP
      assert.equal(convertCurrency(1500000, "GBP"), 790);
      // 1,500,000 NGN / 1500 * 0.92 = 920 EUR
      assert.equal(convertCurrency(1500000, "EUR"), 920);
    });

    it("should support dynamic custom exchange rates from API", () => {
      const customRates = { NGN: 1600, USD: 1, GBP: 0.8, EUR: 0.95 };
      // 1,600,000 NGN / 1600 = 1000 USD
      assert.equal(convertCurrency(1600000, "USD", customRates), 1000);
      // 1,600,000 NGN / 1600 * 0.8 = 800 GBP
      assert.equal(convertCurrency(1600000, "GBP", customRates), 800);
    });

    it("should handle edge cases safely", () => {
      assert.equal(convertCurrency(0, "USD"), 0);
      assert.equal(convertCurrency(-500, "USD"), 0);
    });
  });

  describe("formatCurrencySymbol", () => {
    it("should format currency symbols with proper grouping", () => {
      assert.equal(formatCurrencySymbol(250000, "NGN"), "₦250,000");
      assert.equal(formatCurrencySymbol(1000, "USD"), "$1,000");
      assert.equal(formatCurrencySymbol(790, "GBP"), "£790");
      assert.equal(formatCurrencySymbol(920, "EUR"), "€920");
    });
  });

  describe("calculateDynamicScopeEstimate", () => {
    it("should compute standard complexity without surcharge", () => {
      const estimate = calculateDynamicScopeEstimate({
        basePriceNGN: 200000,
        complexity: "standard",
        turnaround: "standard",
        targetCurrency: "NGN",
      });

      assert.equal(estimate.baseAmountNGN, 200000);
      assert.equal(estimate.complexityMultiplier, 1.0);
      assert.equal(estimate.expeditedSurchargeNGN, 0);
      assert.equal(estimate.totalAmountNGN, 200000);
      assert.equal(estimate.formattedDisplay, "₦200,000");
    });

    it("should apply complex (1.5x) and enterprise (2.2x) multipliers", () => {
      const complexEst = calculateDynamicScopeEstimate({
        basePriceNGN: 200000,
        complexity: "complex",
        turnaround: "standard",
        targetCurrency: "NGN",
      });
      assert.equal(complexEst.totalAmountNGN, 300000);

      const enterpriseEst = calculateDynamicScopeEstimate({
        basePriceNGN: 200000,
        complexity: "enterprise",
        turnaround: "standard",
        targetCurrency: "NGN",
      });
      assert.equal(enterpriseEst.totalAmountNGN, 440000);
    });

    it("should apply +25% expedited turnaround surcharge", () => {
      const expeditedEst = calculateDynamicScopeEstimate({
        basePriceNGN: 200000,
        complexity: "standard",
        turnaround: "expedited",
        targetCurrency: "NGN",
      });
      // 200,000 + 25% = 250,000
      assert.equal(expeditedEst.expeditedSurchargeNGN, 50000);
      assert.equal(expeditedEst.totalAmountNGN, 250000);
    });

    it("should convert dynamic estimate into USD/GBP/EUR correctly", () => {
      const usdEst = calculateDynamicScopeEstimate({
        basePriceNGN: 1500000,
        complexity: "standard",
        turnaround: "standard",
        targetCurrency: "USD",
      });
      assert.equal(usdEst.convertedAmount, 1000);
      assert.equal(usdEst.formattedDisplay, "$1,000");

      const gbpEst = calculateDynamicScopeEstimate({
        basePriceNGN: 1500000,
        complexity: "standard",
        turnaround: "standard",
        targetCurrency: "GBP",
      });
      assert.equal(gbpEst.convertedAmount, 790);
      assert.equal(gbpEst.formattedDisplay, "£790");
    });
  });
});
