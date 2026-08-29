import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  filterSnackMenu,
  calculateSnackOrderRewardMinutes,
  WIFI_BOOSTER_PASSES,
  FALLBACK_SNACK_ITEMS,
  HubSnackItem,
} from "../utils/hubData";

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

  describe("WIFI_BOOSTER_PASSES", () => {
    it("should define standard 1hr, 3hr, and Full Day booster passes", () => {
      assert.equal(WIFI_BOOSTER_PASSES.length, 3);

      const oneHr = WIFI_BOOSTER_PASSES.find((p) => p.id === "wifi-1hr");
      assert.ok(oneHr);
      assert.equal(oneHr.durationMinutes, 60);
      assert.equal(oneHr.priceKobo, 50000);

      const threeHr = WIFI_BOOSTER_PASSES.find((p) => p.id === "wifi-3hr");
      assert.ok(threeHr);
      assert.equal(threeHr.durationMinutes, 180);
      assert.equal(threeHr.priceKobo, 120000);

      const dayPass = WIFI_BOOSTER_PASSES.find((p) => p.id === "wifi-day");
      assert.ok(dayPass);
      assert.equal(dayPass.durationMinutes, 480);
      assert.equal(dayPass.priceKobo, 250000);
    });
  });
});
