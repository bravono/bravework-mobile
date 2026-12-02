import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ID_TYPES,
  validateSingleDocument,
  validateVerificationPayload,
  formatDocumentSize,
  generateSimulatedDocument,
  createVerificationFormData,
  MAX_DOCUMENT_SIZE_BYTES,
} from "../utils/verificationData";

describe("Identity Verification & Document Utilities Suite", () => {
  describe("ID_TYPES Configuration", () => {
    it("should include accepted national identification documents", () => {
      assert.ok(ID_TYPES.length >= 4);
      const nin = ID_TYPES.find((t) => t.id === "nin");
      assert.ok(nin);
      assert.equal(nin.requiresBack, false);

      const driversLicense = ID_TYPES.find((t) => t.id === "drivers_license");
      assert.ok(driversLicense);
      assert.equal(driversLicense.requiresBack, true);
    });
  });

  describe("formatDocumentSize", () => {
    it("should format KB and MB correctly", () => {
      assert.equal(formatDocumentSize(512 * 1024), "512 KB");
      assert.equal(formatDocumentSize(2 * 1024 * 1024), "2.0 MB");
      assert.equal(formatDocumentSize(0), "0 KB");
      assert.equal(formatDocumentSize(undefined), "0 KB");
    });
  });

  describe("validateSingleDocument", () => {
    it("should validate valid image documents", () => {
      const doc = {
        uri: "file://valid_id.jpg",
        name: "id.jpg",
        type: "image/jpeg",
        sizeBytes: 1.5 * 1024 * 1024,
      };
      const res = validateSingleDocument(doc, "ID Front");
      assert.equal(res.isValid, true);
    });

    it("should reject documents missing uri or empty", () => {
      const res = validateSingleDocument(null, "ID Front");
      assert.equal(res.isValid, false);
      assert.ok(res.errorMessage?.includes("required"));
    });

    it("should reject documents exceeding 5MB file limit", () => {
      const oversizedDoc = {
        uri: "file://huge_photo.jpg",
        name: "huge.jpg",
        type: "image/jpeg",
        sizeBytes: 6 * 1024 * 1024, // 6 MB
      };
      const res = validateSingleDocument(oversizedDoc, "ID Front");
      assert.equal(res.isValid, false);
      assert.ok(res.errorMessage?.includes("5MB"));
    });

    it("should reject unsupported file types", () => {
      const invalidTypeDoc = {
        uri: "file://doc.exe",
        name: "doc.exe",
        type: "application/x-msdownload",
        sizeBytes: 100 * 1024,
      };
      const res = validateSingleDocument(invalidTypeDoc, "ID Front");
      assert.equal(res.isValid, false);
      assert.ok(res.errorMessage?.includes("JPG, PNG"));
    });
  });

  describe("validateVerificationPayload", () => {
    it("should accept valid single-sided ID submission (NIN)", () => {
      const front = generateSimulatedDocument("front", "nin");
      const selfie = generateSimulatedDocument("selfie", "nin");

      const payload = {
        idType: "nin",
        idCardFront: front,
        selfieWithId: selfie,
      };

      const res = validateVerificationPayload(payload);
      assert.equal(res.isValid, true);
      assert.equal(res.missingFields.length, 0);
    });

    it("should reject dual-sided ID if back document is missing", () => {
      const front = generateSimulatedDocument("front", "drivers_license");
      const selfie = generateSimulatedDocument("selfie", "drivers_license");

      const payload = {
        idType: "drivers_license",
        idCardFront: front,
        idCardBack: null,
        selfieWithId: selfie,
      };

      const res = validateVerificationPayload(payload);
      assert.equal(res.isValid, false);
      assert.ok(res.missingFields.includes("idCardBack"));
      assert.ok(res.errorMessage?.includes("both the front and back"));
    });

    it("should accept dual-sided ID when back is provided", () => {
      const front = generateSimulatedDocument("front", "drivers_license");
      const back = generateSimulatedDocument("back", "drivers_license");
      const selfie = generateSimulatedDocument("selfie", "drivers_license");

      const payload = {
        idType: "drivers_license",
        idCardFront: front,
        idCardBack: back,
        selfieWithId: selfie,
      };

      const res = validateVerificationPayload(payload);
      assert.equal(res.isValid, true);
    });

    it("should reject invalid ID types", () => {
      const front = generateSimulatedDocument("front", "nin");
      const selfie = generateSimulatedDocument("selfie", "nin");

      const payload = {
        idType: "gym_membership",
        idCardFront: front,
        selfieWithId: selfie,
      };

      const res = validateVerificationPayload(payload);
      assert.equal(res.isValid, false);
      assert.ok(res.missingFields.includes("idType"));
    });
  });

  describe("createVerificationFormData", () => {
    it("should create standard FormData object containing document metadata", () => {
      const front = generateSimulatedDocument("front", "nin");
      const selfie = generateSimulatedDocument("selfie", "nin");

      const payload = {
        idType: "nin",
        idCardFront: front,
        selfieWithId: selfie,
      };

      const formData = createVerificationFormData(payload);
      assert.ok(formData);
    });
  });
});
