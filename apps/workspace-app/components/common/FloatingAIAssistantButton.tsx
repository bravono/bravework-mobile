import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, Text } from "react-native";
import { colors } from "@bravework/theme";
import { Sparkles } from "lucide-react-native";
import AICustomerServiceModal from "./AICustomerServiceModal";

export default function FloatingAIAssistantButton() {
  const [modalVisible, setModalVisible] = useState<boolean>(false);

  return (
    <>
      <View style={styles.floatingContainer} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
          accessibilityLabel="Open AI Customer Service"
        >
          <View style={styles.iconWrapper}>
            <Sparkles size={20} color={colors.neutral.white} />
          </View>
          <Text style={styles.buttonLabel}>Ask AI</Text>
        </TouchableOpacity>
      </View>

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
    bottom: 16,
    right: 16,
    zIndex: 999,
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
});
