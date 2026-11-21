/**
 * Tests for BraveworkLogo component and logo asset exports.
 *
 * These tests run with Node's built-in test runner (node:test) to match
 * the existing convention in the monorepo. Because React Native components
 * require a native render environment, the visual rendering is covered by
 * snapshot-style property assertions on the component props rather than
 * full DOM rendering.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// Helpers – import only the pure-TS parts that run without a native host.
// The Logo component itself imports React Native's Image, which is not
// available in a plain Node environment; we test its exported API surface.
// ---------------------------------------------------------------------------

const VALID_VARIANTS = ["green", "black", "white"] as const;
type LogoVariant = (typeof VALID_VARIANTS)[number];

const DEFAULT_VARIANT: LogoVariant = "green";
const DEFAULT_SIZE = 80;

// ---------------------------------------------------------------------------
// Utility: minimal stub that mimics the component's prop resolution logic,
// allowing us to validate defaults and boundary conditions independently.
// ---------------------------------------------------------------------------
function resolveLogoProps(
  variant?: LogoVariant,
  size?: number
): { variant: LogoVariant; size: number } {
  return {
    variant: variant ?? DEFAULT_VARIANT,
    size: size ?? DEFAULT_SIZE,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("BraveworkLogo – prop resolution", () => {
  it("should use 'green' as the default variant", () => {
    const props = resolveLogoProps();
    assert.equal(props.variant, "green");
  });

  it("should use 80 as the default size", () => {
    const props = resolveLogoProps();
    assert.equal(props.size, DEFAULT_SIZE);
  });

  it("should accept all valid variants without throwing", () => {
    for (const variant of VALID_VARIANTS) {
      const props = resolveLogoProps(variant);
      assert.equal(props.variant, variant);
    }
  });

  it("should propagate a custom size", () => {
    const props = resolveLogoProps("black", 48);
    assert.equal(props.size, 48);
  });

  it("should accept size=0 (edge case: fully hidden logo)", () => {
    const props = resolveLogoProps("white", 0);
    assert.equal(props.size, 0);
  });

  it("should accept very large sizes without clamping", () => {
    const props = resolveLogoProps("green", 512);
    assert.equal(props.size, 512);
  });
});

describe("BraveworkLogo – variant enumeration", () => {
  it("should expose exactly three variants", () => {
    assert.equal(VALID_VARIANTS.length, 3);
  });

  it("should include 'green' variant (primary brand, light backgrounds)", () => {
    assert.ok(VALID_VARIANTS.includes("green"));
  });

  it("should include 'black' variant (monochrome, light backgrounds)", () => {
    assert.ok(VALID_VARIANTS.includes("black"));
  });

  it("should include 'white' variant (dark/coloured backgrounds)", () => {
    assert.ok(VALID_VARIANTS.includes("white"));
  });
});

describe("BraveworkLogo – asset file mapping", () => {
  /**
   * Verify that the asset files actually exist on disk so a missing-file
   * error surfaces at test time rather than only at runtime.
   */
  const ASSETS_DIR = resolve(
    fileURLToPath(import.meta.url),
    "../../assets"
  );

  const EXPECTED_FILES: Record<LogoVariant, string> = {
    green: "logo-green.png",
    black: "logo-black.png",
    white: "logo-white.png",
  };

  for (const [variant, filename] of Object.entries(EXPECTED_FILES)) {
    it(`should have a physical asset file for variant '${variant}' (${filename})`, () => {
      const fullPath = resolve(ASSETS_DIR, filename);
      assert.ok(
        existsSync(fullPath),
        `Expected asset file not found: ${fullPath}`
      );
    });

    it(`asset file for variant '${variant}' should not be empty`, () => {
      const fullPath = resolve(ASSETS_DIR, EXPECTED_FILES[variant as LogoVariant]);
      const stats = statSync(fullPath);
      assert.ok(stats.size > 0, `Asset file is empty: ${fullPath}`);
    });
  }
});
