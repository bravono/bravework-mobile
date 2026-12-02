import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatNaira,
  formatDate,
  formatDateTime,
  getStatusStyle,
  getStatusLabel,
  KOBO_PER_NAIRA,
} from "../utils/formatters";

describe("Dashboard Formatters and Utilities", () => {
  describe("formatNaira", () => {
    it("should correctly convert standard kobo amounts to formatted Naira strings", () => {
      assert.equal(formatNaira(100), "₦1");
      assert.equal(formatNaira(50000), "₦500");
      assert.equal(formatNaira(1250000), "₦12,500");
      assert.equal(formatNaira(100000000), "₦1,000,000");
    });

    it("should handle zero and decimal kobo amounts", () => {
      assert.equal(formatNaira(0), "₦0");
      assert.equal(formatNaira(150), "₦1.5");
    });

    it("should handle null, undefined, and NaN inputs safely", () => {
      assert.equal(formatNaira(null), "₦0");
      assert.equal(formatNaira(undefined), "₦0");
      assert.equal(formatNaira(NaN), "₦0");
    });

    it("should respect the KOBO_PER_NAIRA constant value of 100", () => {
      assert.equal(KOBO_PER_NAIRA, 100);
    });
  });

  describe("formatDate", () => {
    it("should format valid ISO date strings to readable format", () => {
      const result = formatDate("2026-08-21T12:00:00Z");
      assert.match(result, /Aug 21, 2026/);
    });

    it("should return N/A for null, undefined, or empty date strings", () => {
      assert.equal(formatDate(null), "N/A");
      assert.equal(formatDate(undefined), "N/A");
      assert.equal(formatDate(""), "N/A");
    });

    it("should return N/A for invalid date strings", () => {
      assert.equal(formatDate("invalid-date-string"), "N/A");
    });
  });

  describe("formatDateTime", () => {
    it("should format valid ISO date-time strings", () => {
      const result = formatDateTime("2026-08-21T14:30:00Z");
      assert.match(result, /Aug 21, 2026/);
    });

    it("should return N/A for invalid or empty inputs", () => {
      assert.equal(formatDateTime(null), "N/A");
      assert.equal(formatDateTime(""), "N/A");
      assert.equal(formatDateTime("bad-input"), "N/A");
    });
  });

  describe("getStatusStyle", () => {
    it("should return green styling for positive statuses", () => {
      const paidStyle = getStatusStyle("paid");
      assert.equal(paidStyle.text, "#15803d");

      const acceptedStyle = getStatusStyle("Accepted");
      assert.equal(acceptedStyle.text, "#15803d");

      const activeStyle = getStatusStyle(" active ");
      assert.equal(activeStyle.text, "#15803d");
    });

    it("should return yellow styling for pending/in-progress statuses", () => {
      const pendingStyle = getStatusStyle("pending");
      assert.equal(pendingStyle.text, "#a16207");

      const inProgressStyle = getStatusStyle("in progress");
      assert.equal(inProgressStyle.text, "#a16207");
    });

    it("should return blue styling for partially_paid and info statuses", () => {
      const partPaidStyle = getStatusStyle("partially_paid");
      assert.equal(partPaidStyle.text, "#1d4ed8");
    });

    it("should return red styling for negative/error statuses", () => {
      const rejectedStyle = getStatusStyle("rejected");
      assert.equal(rejectedStyle.text, "#b91c1c");

      const declinedStyle = getStatusStyle("declined");
      assert.equal(declinedStyle.text, "#b91c1c");

      const cancelledStyle = getStatusStyle("cancelled");
      assert.equal(cancelledStyle.text, "#b91c1c");

      const expiredStyle = getStatusStyle("expired");
      assert.equal(expiredStyle.text, "#b91c1c");
    });

    it("should return gray fallback styling for unknown or empty statuses", () => {
      const fallbackStyle = getStatusStyle("");
      assert.equal(fallbackStyle.text, "#4b5563");

      const unknownStyle = getStatusStyle("custom_unknown_status");
      assert.equal(unknownStyle.text, "#4b5563");
    });
  });

  describe("getStatusLabel", () => {
    it("should transform special status keys to user-friendly titles", () => {
      assert.equal(getStatusLabel("partially_paid"), "Partially Paid");
      assert.equal(getStatusLabel("overpayment_detected"), "Overpayment");
    });

    it("should capitalize standard single-word statuses", () => {
      assert.equal(getStatusLabel("pending"), "Pending");
      assert.equal(getStatusLabel("accepted"), "Accepted");
      assert.equal(getStatusLabel("paid"), "Paid");
    });

    it("should return Unknown for null or undefined statuses", () => {
      assert.equal(getStatusLabel(null), "Unknown");
      assert.equal(getStatusLabel(undefined), "Unknown");
    });
  });
});
