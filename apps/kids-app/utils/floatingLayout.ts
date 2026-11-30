/**
 * Layout maths for the floating overlays (the "Ask AI" pill and the
 * "Back to Top" button) so they stack instead of overlapping, and so the pill
 * never lands on top of a screen's sticky bottom call-to-action.
 *
 * Three bottom heights matter:
 *  - the tab bar, measured from the navigator when there is one;
 *  - a sticky footer (the Learn screen's bottom call-to-action), which sits on
 *    the bottom edge and is reported by that screen through
 *    `setStickyFooterHeight`;
 *  - the Ask AI pill itself, which sits just above the tallest of them.
 *
 * The pill can also be dragged by the user. A dragged position is kept for the
 * current screen until the user switches tab or presses the pill's reset
 * control, so a screen whose footer it covers can be freed by hand.
 *
 * Kept free of react-native imports so it can be unit tested under node.
 */

/** Height the Kids tab bar renders at (see app/(tabs)/_layout.tsx). */
export const KIDS_TAB_BAR_HEIGHT = 64;

/** Gap between whatever is below the pill and the bottom of the pill. */
export const ASSISTANT_BOTTOM_GAP = 10;

/** Height of the Ask AI pill plus the gap above it. */
export const ASSISTANT_PILL_STACK = 46;

/** Vertical travel used to tell a drag apart from a tap. */
export const DRAG_THRESHOLD = 6;

/**
 * Height the floating pill renders at: 8 + 28 + 8 of padding and icon, plus
 * the 1.5pt border on each side.
 */
export const ASSISTANT_PILL_HEIGHT = 47;

/**
 * Smallest distance kept between the dragged pill and the top of the screen,
 * so it can never be dragged under the status bar or the app header.
 */
export const ASSISTANT_MIN_TOP_CLEARANCE = 96;

/**
 * Distance from the bottom of the screen to the bottom of the Ask AI pill.
 *
 * @param tabBarHeight measured tab bar height, 0 when there is no tab bar
 * @param stickyFooterHeight measured sticky footer height, 0 when the screen has none
 */
export function resolveAssistantBottomOffset(
  tabBarHeight: number = 0,
  stickyFooterHeight: number = 0
): number {
  const safeHeight =
    Number.isFinite(tabBarHeight) && tabBarHeight > 0 ? tabBarHeight : KIDS_TAB_BAR_HEIGHT;
  const safeFooter =
    Number.isFinite(stickyFooterHeight) && stickyFooterHeight > 0 ? stickyFooterHeight : 0;

  return Math.max(safeHeight, safeFooter) + ASSISTANT_BOTTOM_GAP;
}

/** Distance from the bottom of the screen to the bottom of "Back to Top". */
export function resolveBackToTopOffset(
  tabBarHeight: number = 0,
  stickyFooterHeight: number = 0
): number {
  return resolveAssistantBottomOffset(tabBarHeight, stickyFooterHeight) + ASSISTANT_PILL_STACK;
}

/**
 * Where the pill actually sits: the user's dragged position when there is one,
 * otherwise the resolved default.
 */
export function resolveEffectiveAssistantOffset(
  defaultOffset: number,
  draggedOffset: number | null
): number {
  if (draggedOffset === null || !Number.isFinite(draggedOffset)) return defaultOffset;
  return draggedOffset;
}

/** Highest the pill may be dragged to (distance from the bottom of the screen). */
export function resolveMaxAssistantOffset(screenHeight: number): number {
  const height = Number.isFinite(screenHeight) && screenHeight > 0 ? screenHeight : 0;
  return Math.max(0, height - ASSISTANT_MIN_TOP_CLEARANCE - ASSISTANT_PILL_HEIGHT);
}

/** Clamp a dragged offset into the range the screen allows. */
export function clampAssistantOffset(
  offset: number,
  screenHeight: number,
  minOffset: number = 0
): number {
  const max = resolveMaxAssistantOffset(screenHeight);
  const floor = Math.max(0, Number.isFinite(minOffset) ? minOffset : 0);
  const value = Number.isFinite(offset) ? offset : floor;
  if (value < floor) return floor;
  if (value > max) return max;
  return value;
}

/** True when the finger moved far enough vertically to count as a drag, not a tap. */
export function isDragGesture(dy: number, threshold: number = DRAG_THRESHOLD): boolean {
  return Math.abs(Number.isFinite(dy) ? dy : 0) >= threshold;
}

/** Tab whose footer the pill must clear, and the height that footer reports. */
export type StickyFooterHeights = Record<string, number>;

/**
 * Name of the tab a route belongs to ("learn", "parents", …).
 *
 * Expo Router reports route groups such as "(tabs)" as the first segment on
 * web, so a group segment (one wrapped in parentheses) is skipped and the next
 * real segment is used.
 */
export function resolveTabName(segments: readonly string[] | null | undefined): string {
  if (!segments || segments.length === 0) return "";
  for (const segment of segments) {
    if (typeof segment !== "string") continue;
    if (!segment) continue;
    if (segment.startsWith("(") && segment.endsWith(")")) continue;
    return segment;
  }
  return "";
}

/**
 * Height of the sticky footer for a route, or 0 when that screen has none.
 * Unknown tabs and unmeasured footers both fall back to 0.
 */
export function resolveStickyFooterHeight(
  tabName: string,
  heights: StickyFooterHeights | null | undefined
): number {
  if (!heights || !tabName) return 0;
  const value = heights[tabName];
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** Add or replace one tab's footer height, returning a new map. */
export function withStickyFooterHeight(
  heights: StickyFooterHeights | null | undefined,
  tabName: string,
  height: number
): StickyFooterHeights {
  const next: StickyFooterHeights = { ...(heights ?? {}) };
  const safe = Number.isFinite(height) && height > 0 ? height : 0;
  if (!tabName) return next;
  if (safe === 0) {
    delete next[tabName];
  } else {
    next[tabName] = safe;
  }
  return next;
}
