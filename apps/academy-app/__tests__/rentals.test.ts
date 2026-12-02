import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeRentalCategory,
  normalizeBackendRental,
  calculateRentalCost,
  filterRentals,
  calculateBookingInterval,
  RentalDevice,
} from "../utils/rentalData";

describe("Rental Utilities and Data Normalizers", () => {
  describe("normalizeRentalCategory", () => {
    it("should classify tablets and iPads as iPad category", () => {
      assert.equal(normalizeRentalCategory("iPad Pro", "Tablet"), "iPad");
      assert.equal(normalizeRentalCategory("Graphic Tablet", "Wacom"), "iPad");
    });

    it("should classify studio booths and sound rooms as Studio Space category", () => {
      assert.equal(normalizeRentalCategory("Studio Space", "Sound Booth"), "Studio Space");
      assert.equal(normalizeRentalCategory("Audio Recording Room", "Acoustic"), "Studio Space");
    });

    it("should classify render nodes and Threadrippers as Workstation category", () => {
      assert.equal(normalizeRentalCategory("Workstation", "Threadripper Pro"), "Workstation");
      assert.equal(normalizeRentalCategory("Dual RTX 4090 Workstation", "Tower"), "Workstation");
    });

    it("should classify laptops and MacBooks as Laptop category", () => {
      assert.equal(normalizeRentalCategory("Laptop", "MacBook Pro"), "Laptop");
      assert.equal(normalizeRentalCategory("Dell XPS 15", "Laptop"), "Laptop");
    });

    it("should default unknown hardware to Laptop category", () => {
      assert.equal(normalizeRentalCategory("Custom Device", "Special"), "Laptop");
    });
  });

  describe("normalizeBackendRental", () => {
    it("should accurately normalize raw backend database response", () => {
      const raw = {
        rental_id: 42,
        device_name: "Dell XPS 15 (RTX 4070)",
        device_type: "Laptop",
        description: "Creative laptop with RTX 4070",
        specs: "32GB RAM, 1TB SSD",
        processor: "Intel i7-13700H",
        ram: "32GB DDR5",
        storage: "1TB SSD",
        system_type: "Mobile Workstation",
        hourly_rate_kobo: 350000,
        location_city: "Lagos",
        location_address: "Ikeja Studio Hub",
        has_internet: true,
        has_backup_power: true,
        is_partner: true,
        is_office: false,
        owner_verified: true,
        imagesArray: ["https://images.test/device.jpg"],
      };

      const normalized = normalizeBackendRental(raw);

      assert.equal(normalized.id, 42);
      assert.equal(normalized.deviceName, "Dell XPS 15 (RTX 4070)");
      assert.equal(normalized.category, "Laptop");
      assert.equal(normalized.hourlyRateKobo, 350000);
      assert.equal(normalized.hourlyRateNaira, 3500);
      assert.equal(normalized.hourlyRateFormatted, "NGN 3,500/hr");
      assert.equal(normalized.isPartner, true);
      assert.equal(normalized.rentalType, "hub");
      assert.equal(normalized.images[0], "https://images.test/device.jpg");
    });

    it("should provide safe fallbacks for missing raw properties", () => {
      const raw = {
        id: 10,
      };

      const normalized = normalizeBackendRental(raw);

      assert.equal(normalized.id, 10);
      assert.equal(normalized.hourlyRateKobo, 0);
      assert.equal(normalized.hourlyRateNaira, 0);
      assert.equal(normalized.hourlyRateFormatted, "NGN 0/hr");
      assert.ok(normalized.images.length > 0);
      assert.equal(normalized.rentalType, "p2p");
    });
  });

  describe("calculateRentalCost", () => {
    it("should compute standard subtotal and total without discount", () => {
      const result = calculateRentalCost(350000, 4, false);

      assert.equal(result.durationHours, 4);
      assert.equal(result.hourlyRateKobo, 350000);
      assert.equal(result.hourlyRateNaira, 3500);
      assert.equal(result.subtotalKobo, 1400000);
      assert.equal(result.subtotalNaira, 14000);
      assert.equal(result.discountKobo, 0);
      assert.equal(result.totalKobo, 1400000);
      assert.equal(result.totalNaira, 14000);
      assert.equal(result.formattedTotal, "NGN 14,000");
    });

    it("should apply 10% student discount when eligible", () => {
      const result = calculateRentalCost(350000, 4, true);

      assert.equal(result.hasStudentDiscount, true);
      assert.equal(result.subtotalKobo, 1400000);
      assert.equal(result.discountKobo, 140000);
      assert.equal(result.discountNaira, 1400);
      assert.equal(result.totalKobo, 1260000);
      assert.equal(result.totalNaira, 12600);
      assert.equal(result.formattedTotal, "NGN 12,600");
    });

    it("should enforce minimum duration of 1 hour", () => {
      const result = calculateRentalCost(500000, 0, false);
      assert.equal(result.durationHours, 1);
      assert.equal(result.totalNaira, 5000);
    });
  });

  describe("filterRentals", () => {
    // Test fixtures only — the app reads its inventory from the database.
    const sampleCatalog: RentalDevice[] = [
      {
        id: 1,
        deviceName: "Dell XPS 15 (RTX 4070 / 32GB RAM)",
        deviceType: "Laptop",
        category: "Laptop",
        description: "Creative laptop.",
        specs: "Intel i7-13700H, 32GB DDR5 RAM, 1TB NVMe SSD, NVIDIA RTX 4070 8GB",
        processor: "Intel Core i7-13700H",
        ram: "32GB DDR5",
        storage: "1TB NVMe SSD",
        systemType: "Mobile Workstation",
        hourlyRateKobo: 350000,
        hourlyRateNaira: 3500,
        hourlyRateFormatted: "NGN 3,500/hr",
        locationCity: "Lagos",
        locationAddress: "Bravework Studio Hub (Desk 01)",
        hasInternet: true,
        hasBackupPower: true,
        isPartner: true,
        isOffice: true,
        ownerVerified: true,
        images: ["https://images.test/xps.jpg"],
        rentalType: "hub",
      },
      {
        id: 2,
        deviceName: "AMD Threadripper Pro Render Workstation",
        deviceType: "Workstation",
        category: "Workstation",
        description: "Render node.",
        specs: "Threadripper Pro 5995WX, 128GB RAM, Dual RTX 4090",
        processor: "Threadripper Pro 5995WX",
        ram: "128GB",
        storage: "4TB NVMe SSD",
        systemType: "Tower",
        hourlyRateKobo: 900000,
        hourlyRateNaira: 9000,
        hourlyRateFormatted: "NGN 9,000/hr",
        locationCity: "Abuja",
        locationAddress: "Partner Hub, Wuse 2",
        hasInternet: true,
        hasBackupPower: true,
        isPartner: true,
        isOffice: false,
        ownerVerified: true,
        images: ["https://images.test/render.jpg"],
        rentalType: "p2p",
      },
      {
        id: 4,
        deviceName: "Apple iPad Pro 12.9 (M2 Chip)",
        deviceType: "iPad",
        category: "iPad",
        description: "Ideal for Procreate illustration and 2D frame animation.",
        specs: "Apple M2, 16GB RAM, 512GB, Apple Pencil 2 Included",
        processor: "Apple M2",
        ram: "16GB",
        storage: "512GB",
        systemType: "Tablet",
        hourlyRateKobo: 200000,
        hourlyRateNaira: 2000,
        hourlyRateFormatted: "NGN 2,000/hr",
        locationCity: "Lagos",
        locationAddress: "Bravework Studio Hub (Desk 02)",
        hasInternet: true,
        hasBackupPower: true,
        isPartner: true,
        isOffice: false,
        ownerVerified: true,
        images: ["https://images.test/ipad.jpg"],
        rentalType: "hub",
      },
    ];

    it("should filter by search keyword matching device name or specs", () => {
      const matched = filterRentals(sampleCatalog, { query: "Threadripper" });
      assert.equal(matched.length, 1);
      assert.equal(matched[0].id, 2);
    });

    it("should filter by category pill", () => {
      const matched = filterRentals(sampleCatalog, { category: "iPad" });
      assert.equal(matched.length, 1);
      assert.equal(matched[0].category, "iPad");
    });

    it("should filter by partner hub rental type", () => {
      const matched = filterRentals(sampleCatalog, { rentalType: "hub" });
      assert.ok(matched.every((d) => d.rentalType === "hub"));
    });

    it("should filter by city location", () => {
      const matched = filterRentals(sampleCatalog, { city: "Abuja" });
      assert.equal(matched.length, 1);
      assert.equal(matched[0].locationCity, "Abuja");
    });

    it("should return empty array if no devices match criteria", () => {
      const matched = filterRentals(sampleCatalog, { query: "NonExistentQuantumComputer999" });
      assert.equal(matched.length, 0);
    });
  });

  describe("calculateBookingInterval", () => {
    it("should construct valid ISO timestamps with calculated end time", () => {
      const interval = calculateBookingInterval("2026-09-01", "10:00", 3);

      assert.equal(interval.duration, 3);
      assert.ok(interval.startTime.startsWith("2026-09-01"));
      
      const startMs = new Date(interval.startTime).getTime();
      const endMs = new Date(interval.endTime).getTime();
      assert.equal(endMs - startMs, 3 * 60 * 60 * 1000);
    });
  });
});
