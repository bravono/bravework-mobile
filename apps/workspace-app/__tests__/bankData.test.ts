import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  NIGERIAN_BANKS,
  validateNuban,
  findBankByCode,
  resolveAccountName,
  calculateWithdrawalBreakdown,
  maskAccountNumber,
  MIN_PAYOUT_NAIRA,
  FLAT_TRANSFER_FEE_NAIRA,
} from "../utils/bankData";

describe("Nigerian Bank & Settlement Utilities Suite", () => {
  describe("NIGERIAN_BANKS Registry", () => {
    it("should contain major Nigerian commercial banks and fintechs", () => {
      assert.ok(NIGERIAN_BANKS.length >= 10);
      const gtBank = NIGERIAN_BANKS.find((b) => b.code === "058");
      assert.ok(gtBank);
      assert.equal(gtBank.name, "Guaranty Trust Bank (GTBank)");
      assert.equal(gtBank.type, "commercial");

      const kuda = NIGERIAN_BANKS.find((b) => b.code === "50211");
      assert.ok(kuda);
      assert.equal(kuda.name, "Kuda Bank");
      assert.equal(kuda.type, "fintech");
    });

    it("should find bank by code accurately", () => {
      const bank = findBankByCode("011");
      assert.ok(bank);
      assert.equal(bank.name, "First Bank of Nigeria");

      assert.equal(findBankByCode("9999999"), undefined);
    });
  });

  describe("validateNuban", () => {
    it("should validate standard 10-digit NUBAN numbers", () => {
      assert.equal(validateNuban("0123456789"), true);
      assert.equal(validateNuban("2048591740"), true);
      assert.equal(validateNuban(" 1100223344 "), true);
    });

    it("should reject non-10 digit numbers or non-numeric strings", () => {
      assert.equal(validateNuban("123456789"), false); // 9 digits
      assert.equal(validateNuban("12345678901"), false); // 11 digits
      assert.equal(validateNuban("012345678a"), false); // non-numeric
      assert.equal(validateNuban(""), false);
    });
  });

  describe("resolveAccountName", () => {
    it("should resolve demonstration accounts accurately", () => {
      const name1 = resolveAccountName("058", "0123456789");
      assert.equal(name1, "Adewale O. Johnson");

      const name2 = resolveAccountName("044", "2048591740");
      assert.equal(name2, "Chioma N. Okonkwo");
    });

    it("should return fallback verified holder for valid numbers not hardcoded", () => {
      const name = resolveAccountName("058", "9988776655");
      assert.equal(name, "Verified Account Holder");
    });

    it("should return empty string for invalid NUBAN or missing bank", () => {
      assert.equal(resolveAccountName("058", "123"), "");
      assert.equal(resolveAccountName("", "0123456789"), "");
      assert.equal(resolveAccountName("INVALID_BANK", "0123456789"), "");
    });
  });

  describe("calculateWithdrawalBreakdown", () => {
    const availableBalanceKobo = 2500000; // NGN 25,000

    it("should calculate correct net payout and fee for valid amount", () => {
      const calc = calculateWithdrawalBreakdown(10000, availableBalanceKobo);
      assert.equal(calc.isValid, true);
      assert.equal(calc.requestedAmountNaira, 10000);
      assert.equal(calc.transferFeeNaira, FLAT_TRANSFER_FEE_NAIRA);
      assert.equal(calc.netPayoutNaira, 9900);
      assert.equal(calc.totalDebitKobo, 1000000);
      assert.equal(calc.remainingBalanceKobo, 1500000);
    });

    it("should reject amount below minimum threshold", () => {
      const calc = calculateWithdrawalBreakdown(3000, availableBalanceKobo);
      assert.equal(calc.isValid, false);
      assert.ok(calc.errorMessage?.includes(MIN_PAYOUT_NAIRA.toLocaleString()));
    });

    it("should reject amount exceeding available balance", () => {
      const calc = calculateWithdrawalBreakdown(30000, availableBalanceKobo);
      assert.equal(calc.isValid, false);
      assert.ok(calc.errorMessage?.includes("exceeds available balance"));
    });

    it("should handle non-numeric or zero amounts gracefully", () => {
      const calc = calculateWithdrawalBreakdown(0, availableBalanceKobo);
      assert.equal(calc.isValid, false);

      const nanCalc = calculateWithdrawalBreakdown(NaN, availableBalanceKobo);
      assert.equal(nanCalc.isValid, false);
    });
  });

  describe("maskAccountNumber", () => {
    it("should mask account number displaying only last 4 digits", () => {
      assert.equal(maskAccountNumber("0123456789"), "**** 6789");
      assert.equal(maskAccountNumber("2048591740"), "**** 1740");
    });

    it("should return empty or short string as-is", () => {
      assert.equal(maskAccountNumber(""), "");
      assert.equal(maskAccountNumber("123"), "123");
    });
  });
});
