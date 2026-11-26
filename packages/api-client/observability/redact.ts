const SENSITIVE_KEY_PATTERN =
  /^(password|newpassword|currentpassword|token|accesstoken|refreshtoken|secret|apikey|authorization|cookie|creditcard|cvv|otp|mfacode|x-paystack-signature)$/i;

export const REDACTED_PLACEHOLDER = "[REDACTED]";

/**
 * Recursively redacts sensitive fields and structures Error instances
 * so they are safe to log or send to remote observability sinks.
 */
export function sanitizeForLogging(
  value: unknown,
  depth = 0
): Record<string, unknown> {
  if (!value || typeof value !== "object" || depth > 5) {
    return {};
  }

  const output: Record<string, unknown> = {};

  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      output[key] = REDACTED_PLACEHOLDER;
      continue;
    }

    if (val instanceof Error) {
      output[key] = {
        name: val.name,
        message: val.message,
        stack: val.stack,
      };
    } else if (Array.isArray(val)) {
      output[key] = val.slice(0, 25).map((item) =>
        item && typeof item === "object" ? sanitizeForLogging(item, depth + 1) : item
      );
    } else if (val && typeof val === "object") {
      output[key] = sanitizeForLogging(val, depth + 1);
    } else {
      output[key] = val;
    }
  }

  return output;
}

/**
 * Simple universal UUID v4 generator for environments where crypto.randomUUID
 * might not be present (older JavaScript runtimes or React Native Hermes).
 */
export function generateCorrelationId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof (crypto as any).randomUUID === "function"
  ) {
    return (crypto as any).randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
