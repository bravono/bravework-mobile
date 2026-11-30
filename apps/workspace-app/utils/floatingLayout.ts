/**
 * Layout maths for the floating overlays (the "Ask AI" pill and the
 * "Back to Top" button) so they stack instead of overlapping, and so the pill
 * never lands on top of a screen's sticky bottom call-to-action.
 *
 * Three bottom heights matter:
 *  - the tab bar, measured from the navigator when there is one;
 *  - a sticky footer (Studio's "Ready to build your vision?", Academy's
 *    "Ready to accelerate your career?"), which sits on the bottom edge and is
 *    reported by that screen through `setStickyFooterHeight`;
 *  - the Ask AI pill itself, which sits just above the tallest of them.
 *
 * The pill can also be dragged by the user. A dragged position is kept for the
 * current screen until the user switches tab or presses the pill's reset
 * control, so a screen whose footer it covers can be freed by hand.
 *
 * Kept free of react-native imports so it can be unit tested under node.
 */

/** Default height the Workspace tab bar renders at. */
export const WORKSPACE_TAB_BAR_HEIGHT = 64;

/** Gap between whatever is below the pill and the bottom of the pill. */
export const ASSISTANT_BOTTOM_GAP = 10;

/** Height of the Ask AI pill plus the gap above it. */
export const ASSISTANT_PILL_STACK = 48;

/** Vertical travel used to tell a drag apart from a tap. */
export const DRAG_THRESHOLD = 6;

/**
 * Height the floating pill renders at: 8 + 28 + 8 of padding and icon, plus
 * the 1.5pt border on each side.
 */
export const ASSISTANT_PILL_HEIGHT = 47;

/** Approximate width of the floating Ask AI pill button. */
export const ASSISTANT_PILL_WIDTH = 110;

/** Default height of sticky footers in studio and academy (learn) tabs. */
export const DEFAULT_STICKY_FOOTER_HEIGHT = 68;

/** Default side clearance from screen edges. */
export const ASSISTANT_MIN_SIDE_CLEARANCE = 16;

/**
 * Smallest distance kept between the dragged pill and the top of the screen,
 * so it can never be dragged under the status bar or the app header.
 */
export const ASSISTANT_MIN_TOP_CLEARANCE = 96;

/**
 * Distance from the bottom of the screen to the bottom of the Ask AI pill.
 *
 * In bottom tabs navigation, the scene content renders above the tab bar.
 * In tabs with sticky footers (Studio and Academy), the footer sits directly
 * on top of the tab bar. To sit cleanly above the footer rather than on top
 * of it, the pill's bottom offset must equal the tab bar height plus the
 * sticky footer height plus the spacing gap.
 *
 * @param tabBarHeight measured tab bar height, 0 when there is no tab bar
 * @param stickyFooterHeight measured sticky footer height, 0 when the screen has none
 * @param tabName optional active tab name to enforce footer clearance
 */
export function resolveAssistantBottomOffset(
  tabBarHeight: number = 0,
  stickyFooterHeight: number = 0,
  tabName?: string
): number {
  const safeTabBar =
    Number.isFinite(tabBarHeight) && tabBarHeight > 0 ? tabBarHeight : WORKSPACE_TAB_BAR_HEIGHT;

  let safeFooter =
    Number.isFinite(stickyFooterHeight) && stickyFooterHeight > 0 ? stickyFooterHeight : 0;

  // If on studio or learn (academy) tabs, ensure footer height defaults to at least DEFAULT_STICKY_FOOTER_HEIGHT
  const isStudioOrAcademy = tabName === "studio" || tabName === "learn";
  if (isStudioOrAcademy && safeFooter === 0) {
    safeFooter = DEFAULT_STICKY_FOOTER_HEIGHT;
  }

  return safeTabBar + safeFooter + ASSISTANT_BOTTOM_GAP;
}

/** Distance from the bottom of the screen to the bottom of "Back to Top". */
export function resolveBackToTopOffset(
  tabBarHeight: number = 0,
  stickyFooterHeight: number = 0,
  tabName?: string
): number {
  return resolveAssistantBottomOffset(tabBarHeight, stickyFooterHeight, tabName) + ASSISTANT_PILL_STACK;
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

/** Clamp a horizontal right offset so the pill stays within screen margins. */
export function clampAssistantHorizontalOffset(
  rightOffset: number,
  screenWidth: number
): number {
  const minRight = ASSISTANT_MIN_SIDE_CLEARANCE;
  const maxRight = Math.max(minRight, screenWidth - ASSISTANT_PILL_WIDTH - ASSISTANT_MIN_SIDE_CLEARANCE);
  const value = Number.isFinite(rightOffset) ? rightOffset : minRight;
  if (value < minRight) return minRight;
  if (value > maxRight) return maxRight;
  return value;
}

/** True when the finger moved far enough to count as a drag, not a tap. */
export function isDragGesture(
  dy: number,
  dx: number = 0,
  threshold: number = DRAG_THRESHOLD
): boolean {
  const safeDy = Number.isFinite(dy) ? dy : 0;
  const safeDx = Number.isFinite(dx) ? dx : 0;
  return Math.hypot(safeDx, safeDy) >= threshold;
}

/** Tab whose footer the pill must clear, and the height that footer reports. */
export type StickyFooterHeights = Record<string, number>;

/**
 * Name of the tab a route belongs to ("studio", "learn", …).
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
