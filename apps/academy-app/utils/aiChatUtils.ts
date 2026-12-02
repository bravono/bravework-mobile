import { ServiceRecommendation } from "@bravework/api-client";

/**
 * Resolves the in-app Expo Router tab path from a service recommendation action URL.
 */
export function resolveRecommendationRoute(actionUrl: string): string {
  const normalized = (actionUrl || "").toLowerCase().trim();

  if (normalized.includes("service") || normalized.includes("order")) {
    return "/(tabs)/studio";
  }
  if (normalized.includes("academy") || normalized.includes("course") || normalized.includes("learn")) {
    return "/(tabs)/learn";
  }
  if (normalized.includes("rental") || normalized.includes("hardware")) {
    return "/(tabs)/rentals";
  }
  if (normalized.includes("hub") || normalized.includes("wifi")) {
    return "/(tabs)/hub";
  }

  // Fallback to Studio tab for creative services
  return "/(tabs)/studio";
}

/**
 * Validates chat input text before sending.
 */
export function validateChatMessageInput(message: string): { valid: boolean; error?: string } {
  if (!message || typeof message !== "string") {
    return { valid: false, error: "Message cannot be empty." };
  }

  const trimmed = message.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: "Message cannot be empty." };
  }

  if (trimmed.length > 1000) {
    return { valid: false, error: "Message exceeds maximum length of 1000 characters." };
  }

  return { valid: true };
}

/**
 * Formats escalation follow-up submission text.
 */
export function formatFollowUpSubmission(email: string): string {
  return `Visitor follow-up email provided: ${email.trim()}`;
}
