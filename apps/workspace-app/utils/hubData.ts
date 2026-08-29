export type HubCategoryFilter = "ALL" | "SNACKS" | "BEVERAGES" | "MEALS" | "BOOSTERS";

export interface HubSnackItem {
  item_id: number;
  name: string;
  description: string;
  category: "SNACKS" | "BEVERAGES" | "MEALS" | string;
  price_kobo: number;
  wifi_minutes_reward: number;
  is_available: boolean;
}

export interface WifiBoosterPass {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  priceKobo: number;
  badge: string;
}

export const WIFI_BOOSTER_PASSES: WifiBoosterPass[] = [
  {
    id: "wifi-1hr",
    name: "1 Hour High-Speed Pass",
    description: "Starlink 150+ Mbps access for quick downloads, emails, and syncs.",
    durationMinutes: 60,
    priceKobo: 50000, // ₦500
    badge: "Quick Access",
  },
  {
    id: "wifi-3hr",
    name: "3 Hours Creative Session",
    description: "Extended high-speed internet for rendering, modeling, and deep work.",
    durationMinutes: 180,
    priceKobo: 120000, // ₦1,200
    badge: "Most Popular",
  },
  {
    id: "wifi-day",
    name: "Full Day Unlimited Pass",
    description: "All-day high-throughput connection (8 Hours) with priority bandwidth.",
    durationMinutes: 480,
    priceKobo: 250000, // ₦2,500
    badge: "Best Value",
  },
];

export const FALLBACK_SNACK_ITEMS: HubSnackItem[] = [
  {
    item_id: 1,
    name: "Gourmet Roasted Peanuts",
    description: "Crunchy salted peanuts in a sealed pouch. Perfect coding snack.",
    category: "SNACKS",
    price_kobo: 50000,
    wifi_minutes_reward: 30,
    is_available: true,
  },
  {
    item_id: 2,
    name: "Pure Natural Bottled Water",
    description: "Chilled 75cl spring water to keep you refreshed.",
    category: "BEVERAGES",
    price_kobo: 30000,
    wifi_minutes_reward: 30,
    is_available: true,
  },
  {
    item_id: 3,
    name: "Crispy Small Chops Platter",
    description: "Hot spring rolls, samosas, puff puff & gizzard.",
    category: "SNACKS",
    price_kobo: 200000,
    wifi_minutes_reward: 60,
    is_available: true,
  },
  {
    item_id: 4,
    name: "Chilled Soft Drinks & Malt",
    description: "Choice of Coke, Sprite, Malt, or Energy drinks.",
    category: "BEVERAGES",
    price_kobo: 80000,
    wifi_minutes_reward: 30,
    is_available: true,
  },
  {
    item_id: 5,
    name: "Spicy Catfish / Goat Pepper Soup",
    description: "Aromatic, steaming hot local pepper soup.",
    category: "MEALS",
    price_kobo: 350000,
    wifi_minutes_reward: 120,
    is_available: true,
  },
  {
    item_id: 6,
    name: "Bravework Special Jollof Rice Combo",
    description: "Smoky party Jollof rice with grilled chicken & plantain.",
    category: "MEALS",
    price_kobo: 500000,
    wifi_minutes_reward: 180,
    is_available: true,
  },
];

/**
 * Filters lounge snack menu by category tab.
 */
export function filterSnackMenu(
  items: HubSnackItem[] = FALLBACK_SNACK_ITEMS,
  category: HubCategoryFilter = "ALL"
): HubSnackItem[] {
  if (category === "ALL" || category === "BOOSTERS") {
    return items;
  }
  return items.filter((i) => i.category.toUpperCase() === category.toUpperCase());
}

/**
 * Computes tiered Wi-Fi reward minutes for an order.
 */
export function calculateSnackOrderRewardMinutes(
  items: { wifiMinutesReward?: number; quantity?: number }[] = [],
  totalAmountKobo: number = 0
): number {
  let itemMinutes = 0;
  for (const item of items) {
    const qty = Math.max(1, item.quantity || 1);
    const reward = item.wifiMinutesReward || 30;
    itemMinutes += reward * qty;
  }

  // Tiered floor spending
  let tierFloorMinutes = 30;
  if (totalAmountKobo >= 500000) {
    tierFloorMinutes = 180;
  } else if (totalAmountKobo >= 350000) {
    tierFloorMinutes = 120;
  } else if (totalAmountKobo >= 150000) {
    tierFloorMinutes = 60;
  }

  return Math.max(itemMinutes, tierFloorMinutes);
}
