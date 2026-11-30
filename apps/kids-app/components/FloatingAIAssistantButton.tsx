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
import { useSegments } from "expo-router";
import AICustomerServiceModal from "./AICustomerServiceModal";
import { useStickyFooterRegistry } from "./StickyFooterContext";
import {
  clampAssistantOffset,
  isDragGesture,
  resolveAssistantBottomOffset,
  resolveEffectiveAssistantOffset,
  resolveStickyFooterHeight,
  resolveTabName,
} from "../utils/floatingLayout";

/**
 * Floating, draggable "Ask AI" launcher.
 *
 * The pill sits just above the tallest thing on the bottom edge of the screen:
 * the measured tab bar, or a screen's sticky footer when that screen reports
 * one. The user can drag it out of the way; the dragged position is kept per
 * tab and a reset control appears while it is in use. A short tap opens the
 * assistant.
 */
export default function FloatingAIAssistantButton() {
  const [modalVisible, setModalVisible] = useState<boolean>(false);

  // useContext, not the useBottomTabBarHeight() hook: that hook throws outside
  // a bottom-tab screen, and this pill renders above the navigator.
  const measuredTabBarHeight = useContext(BottomTabBarHeightContext);
  const tabBarHeight = typeof measuredTabBarHeight === "number" ? measuredTabBarHeight : 0;

  const { heights } = useStickyFooterRegistry();
  const segments = useSegments();
  const tabName = resolveTabName(segments as string[]);
  const stickyFooterHeight = resolveStickyFooterHeight(tabName, heights);

  const defaultOffset = resolveAssistantBottomOffset(tabBarHeight, stickyFooterHeight);

  const { height: screenHeight } = useWindowDimensions();

  // Dragged positions are remembered per tab, so moving the pill on Learn
  // does not move it on the lessons list.
  const [draggedByTab, setDraggedByTab] = useState<Record<string, number>>({});
  const draggedOffset = tabName && tabName in draggedByTab ? draggedByTab[tabName] : null;

  const offset = resolveEffectiveAssistantOffset(defaultOffset, draggedOffset);

  const [translateY] = useState(() => new Animated.Value(0));

  const isDragged = draggedOffset !== null;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        // A press that moves vertically becomes a drag; a still press stays a tap.
        onMoveShouldSetPanResponder: (_event, gesture) => isDragGesture(gesture.dy),
        onPanResponderGrant: () => {
          translateY.setOffset(0);
          translateY.setValue(0);
        },
        onPanResponderMove: (_event, gesture) => {
          // Dragging up increases the distance from the bottom of the screen.
          translateY.setValue(-gesture.dy);
        },
        onPanResponderRelease: (_event, gesture) => {
          const start = offset;
          const next = clampAssistantOffset(start - gesture.dy, screenHeight, 0);
          translateY.flattenOffset();
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 0,
          }).start();
          if (!isDragGesture(gesture.dy)) return;
          if (!tabName) return;
          setDraggedByTab((previous) => ({ ...previous, [tabName]: next }));
        },
        onPanResponderTerminationRequest: () => true,
      }),
    [offset, screenHeight, tabName, translateY]
  );

  const resetPosition = () => {
    if (!tabName) return;
    setDraggedByTab((previous) => {
      const next = { ...previous };
      delete next[tabName];
      return next;
    });
  };

  return (
    <>
      <Animated.View
        style={[styles.floatingContainer, { bottom: offset, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
          accessibilityLabel="Open AI Customer Service"
          accessibilityHint="Tap to open the assistant, drag to move it out of the way"
          {...panResponder.panHandlers}
        >
          <View style={styles.iconWrapper}>
            <Sparkles size={20} color={colors.neutral.white} />
          </View>
          <Text style={styles.buttonLabel}>Ask AI</Text>
        </TouchableOpacity>

        {isDragged && (
          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetPosition}
            activeOpacity={0.85}
            accessibilityLabel="Move Ask AI back to its default position"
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
    right: 16,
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
