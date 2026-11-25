import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  filterSnackMenu,
  calculateSnackOrderRewardMinutes,
  HubSnackItem,
} from "../utils/hubData";

// Test fixtures only — the app itself reads the menu from the database.
const FALLBACK_SNACK_ITEMS: HubSnackItem[] = [
  { item_id: 1, name: "Peanuts", description: "d", category: "SNACKS", price_kobo: 50000, wifi_minutes_reward: 30, is_available: true },
  { item_id: 2, name: "Water", description: "d", category: "BEVERAGES", price_kobo: 30000, wifi_minutes_reward: 30, is_available: true },
  { item_id: 3, name: "Chops", description: "d", category: "SNACKS", price_kobo: 200000, wifi_minutes_reward: 60, is_available: true },
  { item_id: 4, name: "Malt", description: "d", category: "BEVERAGES", price_kobo: 80000, wifi_minutes_reward: 30, is_available: true },
  { item_id: 5, name: "Pepper Soup", description: "d", category: "MEALS", price_kobo: 350000, wifi_minutes_reward: 120, is_available: true },
];

describe("Hub Lounge Snack & Wi-Fi Booster Suite", () => {
  describe("filterSnackMenu", () => {
    it("should return all snack items when filter is ALL or BOOSTERS", () => {
      const all = filterSnackMenu(FALLBACK_SNACK_ITEMS, "ALL");
      assert.equal(all.length, FALLBACK_SNACK_ITEMS.length);

      const boosters = filterSnackMenu(FALLBACK_SNACK_ITEMS, "BOOSTERS");
      assert.equal(boosters.length, FALLBACK_SNACK_ITEMS.length);
    });

    it("should filter items by SNACKS, BEVERAGES, and MEALS", () => {
      const snacks = filterSnackMenu(FALLBACK_SNACK_ITEMS, "SNACKS");
      assert.equal(snacks.every((i) => i.category === "SNACKS"), true);
      assert.equal(snacks.length > 0, true);

      const drinks = filterSnackMenu(FALLBACK_SNACK_ITEMS, "BEVERAGES");
      assert.equal(drinks.every((i) => i.category === "BEVERAGES"), true);
      assert.equal(drinks.length > 0, true);

      const meals = filterSnackMenu(FALLBACK_SNACK_ITEMS, "MEALS");
      assert.equal(meals.every((i) => i.category === "MEALS"), true);
      assert.equal(meals.length > 0, true);
    });
  });

  describe("calculateSnackOrderRewardMinutes", () => {
    it("should accumulate individual item minutes accurately", () => {
      const items = [
        { wifiMinutesReward: 30, quantity: 1 },
        { wifiMinutesReward: 60, quantity: 2 },
      ];
      // 30 + (60 * 2) = 150 mins
      const totalMinutes = calculateSnackOrderRewardMinutes(items, 100000);
      assert.equal(totalMinutes, 150);
    });

    it("should apply tiered floor minimum spending rewards", () => {
      // Small order: under ₦1,500 -> defaults to item minutes or 30 mins
      assert.equal(calculateSnackOrderRewardMinutes([], 50000), 30);

      // Mid order: ₦1,500 - ₦3,500 (150,000 kobo) -> min 60 mins
      assert.equal(calculateSnackOrderRewardMinutes([], 150000), 60);

      // High order: ₦3,500 - ₦5,000 (350,000 kobo) -> min 120 mins
      assert.equal(calculateSnackOrderRewardMinutes([], 350000), 120);

      // Super order: ₦5,000+ (500,000 kobo) -> min 180 mins
      assert.equal(calculateSnackOrderRewardMinutes([], 500000), 180);
    });
  });
});
