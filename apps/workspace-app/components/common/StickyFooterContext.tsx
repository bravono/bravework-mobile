import { createContext, useContext } from "react";
import type { StickyFooterHeights } from "../../utils/floatingLayout";

/**
 * Measured heights of the sticky bottom call-to-action bars that some screens
 * render, keyed by tab name. The Ask AI pill reads this to sit above a footer
 * instead of on top of its button; screens publish their height with
 * `useStickyFooterHeight`.
 */
export const StickyFooterContext = createContext<{
  heights: StickyFooterHeights;
  setStickyFooterHeight: (tabName: string, height: number) => void;
}>({
  heights: {},
  setStickyFooterHeight: () => {},
});

export function useStickyFooterRegistry() {
  return useContext(StickyFooterContext);
}
