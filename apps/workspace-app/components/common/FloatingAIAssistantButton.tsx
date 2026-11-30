import React, { useContext, useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  PanResponder,
  Animated,
  useWindowDimensions,
} from "react-native";
import { colors } from "@bravework/theme";
import { Sparkles, RotateCcw } from "lucide-react-native";
import { BottomTabBarHeightContext } from "expo-router/build/layouts/Tabs";
import { useSegments, usePathname } from "expo-router";
import AICustomerServiceModal from "./AICustomerServiceModal";
import { useStickyFooterRegistry } from "./StickyFooterContext";
import {
  clampAssistantHorizontalOffset,
  clampAssistantOffset,
  isDragGesture,
  resolveAssistantBottomOffset,
  resolveStickyFooterHeight,
  resolveTabName,
} from "../../utils/floatingLayout";

interface DraggedPosition {
  bottom: number;
  right: number;
}

/**
 * Floating, draggable "Ask AI" launcher.
 *
 * In the Studio and Academy (Learn) tabs, the pill is automatically elevated
 * to sit directly above the sticky bottom call-to-action footer ("Ready to build your
 * vision?", "Ready to accelerate your career?").
 * The button is fully draggable in both directions across the screen. A short tap
 * opens the assistant modal, while a drag moves it out of the way. When moved,
 * a reset button appears to snap it back to its default position.
 */
export default function FloatingAIAssistantButton() {
  const [modalVisible, setModalVisible] = useState<boolean>(false);

  // useContext, not the useBottomTabBarHeight() hook: that hook throws outside
  // a bottom-tab screen, and this pill renders above the navigator.
  const measuredTabBarHeight = useContext(BottomTabBarHeightContext);
  const tabBarHeight = typeof measuredTabBarHeight === "number" ? measuredTabBarHeight : 0;

  const { heights } = useStickyFooterRegistry();
  const segments = useSegments();
  const pathname = usePathname();
  const tabName = resolveTabName(segments as string[]) || resolveTabName(pathname.split("/").filter(Boolean));
  const stickyFooterHeight = resolveStickyFooterHeight(tabName, heights);

  const defaultOffset = resolveAssistantBottomOffset(tabBarHeight, stickyFooterHeight, tabName);

  const { height: screenHeight, width: screenWidth } = useWindowDimensions();

  // Dragged positions are remembered per tab
  const [draggedByTab, setDraggedByTab] = useState<Record<string, DraggedPosition>>({});
  const savedPosition = tabName && tabName in draggedByTab ? draggedByTab[tabName] : null;

  const isDragged = savedPosition !== null;
  const currentBottom = savedPosition ? savedPosition.bottom : defaultOffset;
  const currentRight = savedPosition ? savedPosition.right : 16;

  const [pan] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_event, gesture) => isDragGesture(gesture.dy, gesture.dx),
        onPanResponderGrant: () => {
          pan.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
          useNativeDriver: false,
        }),
        onPanResponderRelease: (_event, gesture) => {
          const isDrag = isDragGesture(gesture.dy, gesture.dx);
          pan.setValue({ x: 0, y: 0 });

          if (!isDrag) {
            setModalVisible(true);
            return;
          }

          if (!tabName) return;

          const rawBottom = currentBottom - gesture.dy;
          const nextBottom = clampAssistantOffset(rawBottom, screenHeight, defaultOffset);
          const rawRight = currentRight - gesture.dx;
          const nextRight = clampAssistantHorizontalOffset(rawRight, screenWidth);

          setDraggedByTab((previous) => ({
            ...previous,
            [tabName]: { bottom: nextBottom, right: nextRight },
          }));
        },
        onPanResponderTerminationRequest: () => true,
      }),
    [currentBottom, currentRight, defaultOffset, pan, screenHeight, screenWidth, tabName]
  );

  const resetPosition = () => {
    if (!tabName) return;
    pan.setValue({ x: 0, y: 0 });
    setDraggedByTab((previous) => {
      const next = { ...previous };
      delete next[tabName];
      return next;
    });
  };

  return (
    <>
      <Animated.View
        style={[
          styles.floatingContainer,
          {
            bottom: currentBottom,
            right: currentRight,
            transform: [{ translateX: pan.x }, { translateY: pan.y }],
          },
        ]}
        pointerEvents="box-none"
      >
        <Animated.View
          style={styles.floatingButton}
          accessibilityLabel="Open AI Customer Service"
          accessibilityHint="Tap to open the assistant, drag to reposition anywhere"
          accessibilityRole="button"
          {...panResponder.panHandlers}
        >
          <View style={styles.iconWrapper}>
            <Sparkles size={20} color={colors.neutral.white} />
          </View>
          <Text style={styles.buttonLabel}>Ask AI</Text>
        </Animated.View>

        {isDragged && (
          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetPosition}
            activeOpacity={0.85}
            accessibilityLabel="Move Ask AI back to its default position"
            accessibilityRole="button"
          >
            <RotateCcw size={14} color={colors.neutral.white} />
          </TouchableOpacity>
        )}
      </Animated.View>

      <AICustomerServiceModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: "absolute",
    zIndex: 999,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  floatingButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary.DEFAULT,
    borderWidth: 1.5,
    borderColor: colors.tertiary.DEFAULT,
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 8,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  iconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.tertiary.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonLabel: {
    color: colors.neutral.white,
    fontSize: 13,
    fontWeight: "bold",
    letterSpacing: 0.2,
  },
  resetButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.neutral.gray600,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
});
