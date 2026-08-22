import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  STUDIO_SERVICES_CATALOG,
  STUDIO_TIMELINE_OPTIONS,
  STUDIO_PORTFOLIO_ITEMS,
  BUDGET_PRESETS_BY_CURRENCY,
} from "../utils/studioData";

describe("Studio Data Catalog and Configuration", () => {
  describe("STUDIO_SERVICES_CATALOG", () => {
    it("should contain all primary studio disciplines", () => {
      assert.ok(STUDIO_SERVICES_CATALOG.length >= 5);

      const serviceIds = STUDIO_SERVICES_CATALOG.map((s) => s.id);
      assert.ok(serviceIds.includes("3d-animation"));
      assert.ok(serviceIds.includes("software-dev"));
      assert.ok(serviceIds.includes("ai-integration"));
      assert.ok(serviceIds.includes("uiux-design"));
      assert.ok(serviceIds.includes("vfx-cgi"));
      assert.ok(serviceIds.includes("game-dev"));
    });

    it("should have unique IDs for every service", () => {
      const ids = STUDIO_SERVICES_CATALOG.map((s) => s.id);
      const uniqueIds = new Set(ids);
      assert.equal(ids.length, uniqueIds.size);
    });

    it("should provide valid starting prices and deliverables for every service", () => {
      for (const service of STUDIO_SERVICES_CATALOG) {
        assert.ok(service.title.length > 0, `Service ${service.id} missing title`);
        assert.ok(service.category.length > 0, `Service ${service.id} missing category`);
        assert.ok(service.description.length > 0, `Service ${service.id} missing description`);
        assert.match(service.startingPrice, /₦/);
        assert.match(service.startingPriceUSD, /\$/);
        assert.ok(service.deliverables.length > 0, `Service ${service.id} missing deliverables`);
        assert.ok(service.tags.length > 0, `Service ${service.id} missing tags`);
        assert.ok(service.subServices.length > 0, `Service ${service.id} missing subServices`);
      }
    });

    it("should provide detailed sub-service scope definitions", () => {
      const devService = STUDIO_SERVICES_CATALOG.find((s) => s.id === "software-dev");
      assert.ok(devService);

      const subNames = devService.subServices.map((sub) => sub.name);
      assert.ok(subNames.includes("Web Applications"));
      assert.ok(subNames.includes("Mobile App Development"));
    });
  });

  describe("STUDIO_TIMELINE_OPTIONS", () => {
    it("should provide urgent, standard, and flexible timeline choices", () => {
      assert.equal(STUDIO_TIMELINE_OPTIONS.length, 3);
      const timelineIds = STUDIO_TIMELINE_OPTIONS.map((t) => t.id);
      assert.ok(timelineIds.includes("urgent"));
      assert.ok(timelineIds.includes("standard"));
      assert.ok(timelineIds.includes("flexible"));
    });

    it("should contain descriptive guidance labels", () => {
      for (const opt of STUDIO_TIMELINE_OPTIONS) {
        assert.ok(opt.label.length > 0);
        assert.ok(opt.description.length > 0);
      }
    });
  });

  describe("BUDGET_PRESETS_BY_CURRENCY", () => {
    it("should support NGN, USD, GBP, and EUR presets", () => {
      assert.ok(BUDGET_PRESETS_BY_CURRENCY.NGN.length > 0);
      assert.ok(BUDGET_PRESETS_BY_CURRENCY.USD.length > 0);
      assert.ok(BUDGET_PRESETS_BY_CURRENCY.GBP.length > 0);
      assert.ok(BUDGET_PRESETS_BY_CURRENCY.EUR.length > 0);
    });

    it("should format currency symbols accurately", () => {
      assert.ok(BUDGET_PRESETS_BY_CURRENCY.NGN.every((p) => p.includes("₦")));
      assert.ok(BUDGET_PRESETS_BY_CURRENCY.USD.every((p) => p.includes("$")));
      assert.ok(BUDGET_PRESETS_BY_CURRENCY.GBP.every((p) => p.includes("£")));
      assert.ok(BUDGET_PRESETS_BY_CURRENCY.EUR.every((p) => p.includes("€")));
    });
  });

  describe("STUDIO_PORTFOLIO_ITEMS", () => {
    it("should include key production case studies", () => {
      assert.ok(STUDIO_PORTFOLIO_ITEMS.length >= 3);
      const titles = STUDIO_PORTFOLIO_ITEMS.map((p) => p.title);
      assert.ok(titles.some((t) => t.includes("Vidlify")));
      assert.ok(titles.some((t) => t.includes("Die Franken")));
      assert.ok(titles.some((t) => t.includes("Passport Legend")));
    });

    it("should list tools and client info for every portfolio piece", () => {
      for (const item of STUDIO_PORTFOLIO_ITEMS) {
        assert.ok(item.client.length > 0);
        assert.ok(item.year.length > 0);
        assert.ok(item.tools.length > 0);
        assert.ok(item.description.length > 0);
      }
    });
  });
});
