import { NotificationItem } from "../types/dashboard";

export type NotificationFilterType = "all" | "unread" | "offers" | "projects";

/**
 * Counts unread notifications.
 */
export function countUnreadNotifications(notifications: NotificationItem[] = []): number {
  return notifications.filter((n) => !n.isRead).length;
}

/**
 * Checks if a notification pertains to a custom offer.
 */
export function isOfferNotification(item: NotificationItem): boolean {
  return Boolean(
    item.offerId ||
    item.link?.includes("custom-offers") ||
    item.title.toLowerCase().includes("offer") ||
    item.message.toLowerCase().includes("custom offer")
  );
}

/**
 * Checks if a notification pertains to orders, bookings, or deliverables.
 */
export function isProjectNotification(item: NotificationItem): boolean {
  const text = `${item.title} ${item.message} ${item.link || ""}`.toLowerCase();
  return (
    text.includes("order") ||
    text.includes("booking") ||
    text.includes("rental") ||
    text.includes("deliverable") ||
    text.includes("invoice")
  );
}

/**
 * Filters notification list based on category tab.
 */
export function filterNotifications(
  notifications: NotificationItem[] = [],
  filter: NotificationFilterType = "all"
): NotificationItem[] {
  switch (filter) {
    case "unread":
      return notifications.filter((n) => !n.isRead);
    case "offers":
      return notifications.filter((n) => isOfferNotification(n));
    case "projects":
      return notifications.filter((n) => isProjectNotification(n));
    case "all":
    default:
      return notifications;
  }
}

export interface ResolvedNotificationRoute {
  module: "overview" | "orders" | "courses" | "invoices" | "offers" | "rentals" | "bookings" | "wallet";
  targetId?: string | number;
}

/**
 * Determines target dashboard module and ID for deep linking.
 */
export function resolveNotificationRoute(item: NotificationItem): ResolvedNotificationRoute {
  const link = (item.link || "").toLowerCase();
  const text = `${item.title} ${item.message}`.toLowerCase();

  // 1. Custom Offer
  if (item.offerId || link.includes("custom-offers") || text.includes("custom offer") || text.includes("offer received")) {
    return {
      module: "offers",
      targetId: item.offerId,
    };
  }

  // 2. Orders & Projects
  if (link.includes("orders") || text.includes("order id") || text.includes("order #") || text.includes("project")) {
    const match = text.match(/order (?:id )?#?(\d+)/i) || link.match(/orders\/(\d+)/i);
    return {
      module: "orders",
      targetId: match ? match[1] : undefined,
    };
  }

  // 3. Bookings & Rentals
  if (link.includes("bookings") || link.includes("rentals") || text.includes("booking") || text.includes("rental")) {
    const match = text.match(/booking (?:id )?#?(\d+)/i) || link.match(/bookings\/(\d+)/i);
    return {
      module: "bookings",
      targetId: match ? parseInt(match[1], 10) : undefined,
    };
  }

  // 4. Invoices & Payments
  if (link.includes("invoices") || text.includes("invoice") || text.includes("payment received")) {
    return {
      module: "invoices",
    };
  }

  // 5. Courses & Learning
  if (link.includes("courses") || text.includes("course") || text.includes("classroom") || text.includes("certificate")) {
    return {
      module: "courses",
    };
  }

  // 6. Wallet
  if (link.includes("wallet") || text.includes("payout") || text.includes("referral commission")) {
    return {
      module: "wallet",
    };
  }

  return {
    module: "overview",
  };
}
