import { useCallback, useLayoutEffect } from "react";
import { usePathname, useSegments } from "expo-router";
import { useStickyFooterRegistry } from "../components/common/StickyFooterContext";
import { resolveTabName } from "../utils/floatingLayout";

/**
 * Publishes a screen's sticky bottom footer height to the Ask AI pill, so the
 * pill floats above the footer's button instead of covering it.
 *
 * Pass the measured height of the footer, or 0 while it is hidden; the height
 * is cleared when the screen unmounts.
 */
export function useStickyFooterHeight(height: number): void {
  const { setStickyFooterHeight } = useStickyFooterRegistry();
  const segments = useSegments();
  const pathname = usePathname();
  const tabName = resolveTabName(segments as string[]) || resolveTabName(pathname.split("/").filter(Boolean));

  useLayoutEffect(() => {
    if (!tabName) return;
    setStickyFooterHeight(tabName, height);
  }, [setStickyFooterHeight, tabName, height]);

  useLayoutEffect(() => {
    if (!tabName) return undefined;
    return () => setStickyFooterHeight(tabName, 0);
  }, [setStickyFooterHeight, tabName]);
}

/** A footer's onLayout handler that reports its height. */
export function useStickyFooterReporter(): (height: number) => void {
  const { setStickyFooterHeight } = useStickyFooterRegistry();
  const segments = useSegments();
  const pathname = usePathname();
  const tabName = resolveTabName(segments as string[]) || resolveTabName(pathname.split("/").filter(Boolean));

  return useCallback(
    (height: number) => {
        if (!tabName) return;
      setStickyFooterHeight(tabName, height);
    },
    [setStickyFooterHeight, tabName]
  );
}
