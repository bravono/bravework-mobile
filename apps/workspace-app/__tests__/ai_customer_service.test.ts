import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  resolveRecommendationRoute,
  validateChatMessageInput,
  formatFollowUpSubmission,
} from "../utils/aiChatUtils";

describe("AI Customer Service Mobile Utilities", () => {
  describe("resolveRecommendationRoute", () => {
    it("should resolve creative services and orders to studio tab", () => {
      assert.equal(resolveRecommendationRoute("/services"), "/(tabs)/studio");
      assert.equal(resolveRecommendationRoute("/order"), "/(tabs)/studio");
      assert.equal(resolveRecommendationRoute("services/3d-animation"), "/(tabs)/studio");
    });

    it("should resolve academy and courses to learn tab", () => {
      assert.equal(resolveRecommendationRoute("/academy"), "/(tabs)/learn");
      assert.equal(resolveRecommendationRoute("/academy/courses/101"), "/(tabs)/learn");
      assert.equal(resolveRecommendationRoute("course-enrollment"), "/(tabs)/learn");
    });

    it("should resolve rentals to rentals tab", () => {
      assert.equal(resolveRecommendationRoute("/rentals"), "/(tabs)/rentals");
      assert.equal(resolveRecommendationRoute("hardware-rentals"), "/(tabs)/rentals");
    });

    it("should resolve hub and wifi to hub tab", () => {
      assert.equal(resolveRecommendationRoute("/hub"), "/(tabs)/hub");
      assert.equal(resolveRecommendationRoute("wifi-lounge"), "/(tabs)/hub");
    });

    it("should default unknown routes to studio tab", () => {
      assert.equal(resolveRecommendationRoute(""), "/(tabs)/studio");
      assert.equal(resolveRecommendationRoute("custom-inquiry"), "/(tabs)/studio");
    });
  });

  describe("validateChatMessageInput", () => {
    it("should reject empty or whitespace-only messages", () => {
      assert.equal(validateChatMessageInput("").valid, false);
      assert.equal(validateChatMessageInput("    ").valid, false);
    });

    it("should reject messages exceeding maximum length", () => {
      const longMessage = "a".repeat(1001);
      const res = validateChatMessageInput(longMessage);
      assert.equal(res.valid, false);
      assert.match(res.error || "", /exceeds maximum length/);
    });

    it("should accept valid customer messages", () => {
      const res = validateChatMessageInput("Can you build a custom mobile application for my startup?");
      assert.equal(res.valid, true);
      assert.equal(res.error, undefined);
    });
  });

  describe("formatFollowUpSubmission", () => {
    it("should format visitor follow-up email into payload string", () => {
      const formatted = formatFollowUpSubmission("client@example.com");
      assert.equal(formatted, "Visitor follow-up email provided: client@example.com");
    });

    it("should trim excess whitespace from email", () => {
      const formatted = formatFollowUpSubmission("  user@braveworkstudio.com   ");
      assert.equal(formatted, "Visitor follow-up email provided: user@braveworkstudio.com");
    });
  });
});
