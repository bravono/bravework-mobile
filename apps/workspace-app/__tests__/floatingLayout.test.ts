import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  resolveAssistantBottomOffset,
  resolveBackToTopOffset,
  resolveEffectiveAssistantOffset,
  resolveMaxAssistantOffset,
  clampAssistantOffset,
  clampAssistantHorizontalOffset,
  isDragGesture,
  resolveTabName,
  resolveStickyFooterHeight,
  withStickyFooterHeight,
  ASSISTANT_BOTTOM_GAP,
  ASSISTANT_PILL_STACK,
  ASSISTANT_PILL_HEIGHT,
  ASSISTANT_MIN_TOP_CLEARANCE,
  DEFAULT_STICKY_FOOTER_HEIGHT,
  DRAG_THRESHOLD,
  WORKSPACE_TAB_BAR_HEIGHT,
} from "../utils/floatingLayout";

describe("Workspace floating overlay layout", () => {
  it("sits the Ask AI pill just above the measured tab bar when no footer is present", () => {
    const offset = resolveAssistantBottomOffset(64);
    assert.equal(offset, 64 + ASSISTANT_BOTTOM_GAP);
  });

  it("falls back to the app tab bar height when no bar is measured", () => {
    const fallback = resolveAssistantBottomOffset(0);
    assert.equal(fallback, WORKSPACE_TAB_BAR_HEIGHT + ASSISTANT_BOTTOM_GAP);
    assert.equal(
      resolveAssistantBottomOffset(Number.NaN),
      fallback,
      "an unknown height uses the same fallback"
    );
  });

  it("always elevates the pill above the sticky footer in Studio tab", () => {
    // When unmeasured, falls back to default sticky footer height
    const unmeasuredStudio = resolveAssistantBottomOffset(64, 0, "studio");
    assert.equal(unmeasuredStudio, 64 + DEFAULT_STICKY_FOOTER_HEIGHT + ASSISTANT_BOTTOM_GAP);

    // When measured, uses the measured footer height above the tab bar
    const measuredStudio = resolveAssistantBottomOffset(64, 72, "studio");
    assert.equal(measuredStudio, 64 + 72 + ASSISTANT_BOTTOM_GAP);
  });

  it("always elevates the pill above the sticky footer in Academy (Learn) tab", () => {
    // When unmeasured, falls back to default sticky footer height
    const unmeasuredAcademy = resolveAssistantBottomOffset(64, 0, "learn");
    assert.equal(unmeasuredAcademy, 64 + DEFAULT_STICKY_FOOTER_HEIGHT + ASSISTANT_BOTTOM_GAP);

    // When measured, uses the measured footer height above the tab bar
    const measuredAcademy = resolveAssistantBottomOffset(64, 68, "learn");
    assert.equal(measuredAcademy, 64 + 68 + ASSISTANT_BOTTOM_GAP);
  });

  it("lifts the pill above both tab bar and sticky footer on screens reporting a footer", () => {
    const withFooter = resolveAssistantBottomOffset(64, 84);
    assert.equal(withFooter, 64 + 84 + ASSISTANT_BOTTOM_GAP);
    assert.ok(
      withFooter > 64 + ASSISTANT_BOTTOM_GAP,
      "a screen with footer pushes the pill strictly above it"
    );

    // Screen without footer keeps standard tab bar offset
    assert.equal(resolveAssistantBottomOffset(64, 0), 64 + ASSISTANT_BOTTOM_GAP);
    assert.equal(resolveAssistantBottomOffset(64, Number.NaN), 64 + ASSISTANT_BOTTOM_GAP);
  });

  it("keeps Back to Top strictly above the Ask AI pill on all screens", () => {
    for (const height of [0, 48, 64, 96]) {
      const pill = resolveAssistantBottomOffset(height);
      const top = resolveBackToTopOffset(height);
      assert.equal(top, pill + ASSISTANT_PILL_STACK);
      assert.ok(top > pill, "back-to-top never overlaps the pill");
    }

    // With sticky footer
    const studioPill = resolveAssistantBottomOffset(64, 70, "studio");
    const studioTop = resolveBackToTopOffset(64, 70, "studio");
    assert.equal(studioTop, studioPill + ASSISTANT_PILL_STACK);
    assert.ok(studioTop > studioPill);
  });

  it("prefers a dragged position over the default", () => {
    assert.equal(resolveEffectiveAssistantOffset(74, null), 74);
    assert.equal(resolveEffectiveAssistantOffset(74, Number.NaN), 74);
    assert.equal(resolveEffectiveAssistantOffset(74, 210), 210);
    assert.equal(resolveEffectiveAssistantOffset(74, 0), 0, "dragged to the bottom edge is kept");
  });

  it("clamps vertical drag within screen boundaries and above footer floor", () => {
    const screenHeight = 900;
    const max = resolveMaxAssistantOffset(screenHeight);
    assert.equal(max, screenHeight - ASSISTANT_MIN_TOP_CLEARANCE - ASSISTANT_PILL_HEIGHT);

    assert.equal(clampAssistantOffset(-50, screenHeight), 0, "cannot drag below the screen");
    assert.equal(clampAssistantOffset(max + 500, screenHeight), max, "cannot drag off the top");
    assert.equal(clampAssistantOffset(300, screenHeight), 300, "a valid position is kept");
    assert.equal(clampAssistantOffset(Number.NaN, screenHeight), 0);

    // Floor enforcement: cannot drag below the footer floor
    const footerFloor = 142;
    assert.equal(clampAssistantOffset(100, screenHeight, footerFloor), footerFloor);
    assert.equal(clampAssistantOffset(200, screenHeight, footerFloor), 200);
  });

  it("clamps horizontal drag within screen boundaries", () => {
    const screenWidth = 400;
    assert.equal(clampAssistantHorizontalOffset(-10, screenWidth), 16, "clamps to minimum side clearance");
    assert.equal(clampAssistantHorizontalOffset(500, screenWidth), screenWidth - 110 - 16, "clamps to left edge");
    assert.equal(clampAssistantHorizontalOffset(100, screenWidth), 100, "valid position preserved");
    assert.equal(clampAssistantHorizontalOffset(Number.NaN, screenWidth), 16);
  });

  it("tells a drag from a tap in 1D and 2D", () => {
    assert.equal(isDragGesture(0), false);
    assert.equal(isDragGesture(DRAG_THRESHOLD - 1), false);
    assert.equal(isDragGesture(DRAG_THRESHOLD), true);
    assert.equal(isDragGesture(-40), true);
    assert.equal(isDragGesture(0, DRAG_THRESHOLD), true, "horizontal movement recognized as drag");
    assert.equal(isDragGesture(4, 5), true, "diagonal movement recognized as drag");
    assert.equal(isDragGesture(2, 2), false, "small wiggle stays a tap");
    assert.equal(isDragGesture(Number.NaN), false);
  });

  it("reads the tab name off the route", () => {
    assert.equal(resolveTabName(["studio"]), "studio");
    assert.equal(resolveTabName(["(tabs)", "learn"]), "learn", "route groups are skipped");
    assert.equal(resolveTabName(["(tabs)", "studio"]), "studio");
    assert.equal(resolveTabName([]), "");
    assert.equal(resolveTabName(null), "");
  });

  it("only reports a footer height for the screen that has one", () => {
    const heights = withStickyFooterHeight({}, "studio", 84);
    assert.equal(resolveStickyFooterHeight("studio", heights), 84);
    assert.equal(resolveStickyFooterHeight("index", heights), 0, "other tabs keep the low pill");
    assert.equal(resolveStickyFooterHeight("studio", null), 0);
    assert.equal(resolveStickyFooterHeight("", heights), 0);

    const cleared = withStickyFooterHeight(heights, "studio", 0);
    assert.deepEqual(cleared, {}, "a footer that unmounts is dropped");
    assert.deepEqual(heights, { studio: 84 }, "the previous map is not mutated");
  });
});
