import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, Text, Platform, StatusBar } from "react-native";
import { colors } from "@bravework/theme";
import { Sparkles } from "lucide-react-native";
import AICustomerServiceModal from "./AICustomerServiceModal";

// Clears the kids tab bar (64pt + padding) so the pill never covers a tab.
const TAB_BAR_CLEARANCE = Platform.OS === "ios" ? 88 : 74;

/** Floating "Ask AI" helper for the kids app. */
export default function FloatingAIAssistantButton() {
  const [modalVisible, setModalVisible] = useState<boolean>(false);

  return (
    <>
      <View
        style={[
          styles.floatingContainer,
          { bottom: TAB_BAR_CLEARANCE + (Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0) },
        ]}
        pointerEvents="box-none"
      >
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
          accessibilityLabel="Ask AI for help"
        >
          <View style={styles.iconWrapper}>
            <Sparkles size={18} color={colors.neutral.white} />
          </View>
          <Text style={styles.buttonLabel}>Ask AI</Text>
        </TouchableOpacity>
      </View>

      <AICustomerServiceModal visible={modalVisible} onClose={() => setModalVisible(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: "absolute",
    right: 14,
    zIndex: 999,
  },
  floatingButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.kids.secondary,
    borderWidth: 1.5,
    borderColor: colors.kids.accent,
    borderRadius: 22,
    paddingVertical: 7,
    paddingHorizontal: 12,
    gap: 7,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 6,
  },
  iconWrapper: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.kids.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonLabel: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
});
