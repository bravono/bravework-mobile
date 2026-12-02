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

/**
 * Filters lounge snack menu by category tab.
 */
export function filterSnackMenu(
  items: HubSnackItem[] = [],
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
