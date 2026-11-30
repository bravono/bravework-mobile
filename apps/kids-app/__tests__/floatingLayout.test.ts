import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  resolveAssistantBottomOffset,
  resolveBackToTopOffset,
  resolveEffectiveAssistantOffset,
  resolveMaxAssistantOffset,
  clampAssistantOffset,
  isDragGesture,
  resolveTabName,
  resolveStickyFooterHeight,
  withStickyFooterHeight,
  ASSISTANT_BOTTOM_GAP,
  ASSISTANT_PILL_STACK,
  ASSISTANT_PILL_HEIGHT,
  ASSISTANT_MIN_TOP_CLEARANCE,
  DRAG_THRESHOLD,
  KIDS_TAB_BAR_HEIGHT,
} from "../utils/floatingLayout";

describe("Kids floating overlay layout", () => {
  it("sits the Ask AI pill just above the measured tab bar", () => {
    const offset = resolveAssistantBottomOffset(64);
    assert.ok(offset >= 64, "pill must clear the tab bar");
    assert.ok(offset <= 64 + ASSISTANT_BOTTOM_GAP + 8, "pill must not float in empty space");
  });

  it("falls back to the app tab bar height when no bar is measured", () => {
    const fallback = resolveAssistantBottomOffset(0);
    assert.ok(fallback >= KIDS_TAB_BAR_HEIGHT);
    assert.equal(
      resolveAssistantBottomOffset(Number.NaN),
      fallback,
      "an unknown height uses the same fallback"
    );
  });

  it("keeps Back to Top strictly above the Ask AI pill", () => {
    for (const height of [0, 48, 64, 96]) {
      const pill = resolveAssistantBottomOffset(height);
      const top = resolveBackToTopOffset(height);
      assert.equal(top, pill + ASSISTANT_PILL_STACK);
      assert.ok(top > pill, "back-to-top never overlaps the pill");
    }
  });

  it("lifts the pill above a sticky footer's button", () => {
    assert.equal(resolveAssistantBottomOffset(64, 84), 84 + ASSISTANT_BOTTOM_GAP);
    assert.equal(
      resolveAssistantBottomOffset(64, 40),
      64 + ASSISTANT_BOTTOM_GAP,
      "a short footer never pulls the pill onto the menu"
    );
    assert.equal(resolveAssistantBottomOffset(64, 0), 64 + ASSISTANT_BOTTOM_GAP);
  });

  it("prefers a dragged position over the default", () => {
    assert.equal(resolveEffectiveAssistantOffset(74, null), 74);
    assert.equal(resolveEffectiveAssistantOffset(74, 210), 210);
  });

  it("clamps a drag inside the screen", () => {
    const screenHeight = 900;
    const max = resolveMaxAssistantOffset(screenHeight);
    assert.equal(max, screenHeight - ASSISTANT_MIN_TOP_CLEARANCE - ASSISTANT_PILL_HEIGHT);
    assert.equal(clampAssistantOffset(-50, screenHeight), 0);
    assert.equal(clampAssistantOffset(max + 500, screenHeight), max);
    assert.equal(clampAssistantOffset(300, screenHeight), 300);
  });

  it("tells a drag from a tap", () => {
    assert.equal(isDragGesture(0), false);
    assert.equal(isDragGesture(DRAG_THRESHOLD - 1), false);
    assert.equal(isDragGesture(DRAG_THRESHOLD), true);
    assert.equal(isDragGesture(-40), true);
  });

  it("reads the tab name off the route", () => {
    assert.equal(resolveTabName(["learn"]), "learn");
    assert.equal(resolveTabName(["(tabs)", "learn"]), "learn", "route groups are skipped");
    assert.equal(resolveTabName([]), "");
    assert.equal(resolveTabName(null), "");
  });

  it("only reports a footer height for the screen that has one", () => {
    const heights = withStickyFooterHeight({}, "learn", 84);
    assert.equal(resolveStickyFooterHeight("learn", heights), 84);
    assert.equal(resolveStickyFooterHeight("parents", heights), 0);
    assert.deepEqual(withStickyFooterHeight(heights, "learn", 0), {});
  });
});
