import { colors } from "@bravework/theme";

export const KOBO_PER_NAIRA = 100;

/**
 * Format a kobo amount into a formatted Naira currency string
 */
export function formatNaira(koboAmount?: number | null): string {
  if (koboAmount == null || isNaN(koboAmount)) {
    return "₦0";
  }
  const naira = koboAmount / KOBO_PER_NAIRA;
  return `₦${naira.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format date string to standard short readable date (e.g. Oct 24, 2024)
 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
}

/**
 * Format date string with time (e.g. Oct 24, 2024, 2:30 PM)
 */
export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "N/A";
  }
}

/**
 * Returns background and text color tokens for different dashboard status badges
 */
export function getStatusStyle(status?: string | null): { bg: string; text: string; border: string } {
  const normalized = (status || "").toLowerCase().trim();

  switch (normalized) {
    case "paid":
    case "accepted":
    case "active":
    case "completed":
    case "success":
      return {
        bg: "#dcfce7", // green-100
        text: "#15803d", // green-700
        border: "#bbf7d0",
      };

    case "pending":
    case "in progress":
    case "waiting":
      return {
        bg: "#fef9c3", // yellow-100
        text: "#a16207", // yellow-700
        border: "#fef08a",
      };

    case "partially_paid":
    case "info":
      return {
        bg: "#dbeafe", // blue-100
        text: "#1d4ed8", // blue-700
        border: "#bfdbfe",
      };

    case "declined":
    case "rejected":
    case "cancelled":
    case "expired":
    case "overdue":
    case "danger":
      return {
        bg: "#fee2e2", // red-100
        text: "#b91c1c", // red-700
        border: "#fecaca",
      };

    default:
      return {
        bg: "#f3f4f6", // gray-100
        text: "#4b5563", // gray-600
        border: "#e5e7eb",
      };
  }
}

/**
 * Format raw status keys to human friendly label
 */
export function getStatusLabel(status?: string | null): string {
  if (!status) return "Unknown";
  switch (status.toLowerCase()) {
    case "partially_paid":
      return "Partially Paid";
    case "overpayment_detected":
      return "Overpayment";
    default:
      return status.charAt(0).toUpperCase() + status.slice(1);
  }
}
