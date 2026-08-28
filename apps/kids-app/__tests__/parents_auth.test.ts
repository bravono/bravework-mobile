import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Helper function to resolve parent display name
export function resolveParentDisplayName(user: { name?: string; fullName?: string; email?: string } | null): string {
  if (!user) {
    return "Parent / Guardian";
  }
  if (user.name) return user.name;
  if (user.fullName) return user.fullName;
  if (user.email) {
    const raw = user.email.split("@")[0].replace(/[._]/g, " ");
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  return "Parent / Guardian";
}

// Helper to verify math gate answer
export function verifyParentGate(n1: number, n2: number, answerText: string): boolean {
  const expected = n1 * n2;
  const parsed = parseInt(answerText, 10);
  return !isNaN(parsed) && parsed === expected;
}

describe("Kids App Parent Dashboard Auth & Gate", () => {
  describe("resolveParentDisplayName", () => {
    it("should return parent name when available", () => {
      const user = { name: "Maria Garcia", email: "maria@parent.com" };
      assert.equal(resolveParentDisplayName(user), "Maria Garcia");
    });

    it("should return parent fullName when name is absent", () => {
      const user = { fullName: "David Beckham", email: "david@parent.com" };
      assert.equal(resolveParentDisplayName(user), "David Beckham");
    });

    it("should format email username when name and fullName are absent", () => {
      const user = { email: "grace.hopper@science.org" };
      assert.equal(resolveParentDisplayName(user), "Grace hopper");
    });

    it("should return default fallback when user is null", () => {
      assert.equal(resolveParentDisplayName(null), "Parent / Guardian");
    });
  });

  describe("verifyParentGate", () => {
    it("should return true for correct multiplication product", () => {
      assert.equal(verifyParentGate(7, 8, "56"), true);
      assert.equal(verifyParentGate(9, 6, "54"), true);
    });

    it("should return false for incorrect answer", () => {
      assert.equal(verifyParentGate(7, 8, "55"), false);
      assert.equal(verifyParentGate(6, 6, "35"), false);
    });

    it("should return false for invalid or empty input strings", () => {
      assert.equal(verifyParentGate(7, 8, ""), false);
      assert.equal(verifyParentGate(7, 8, "abc"), false);
    });
  });
});
