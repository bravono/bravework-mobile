import React from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import { WifiOff, RefreshCw } from "lucide-react-native";

export interface OfflineBannerProps {
  isOffline: boolean;
  onRetry?: () => void;
  message?: string;
}

export default function OfflineBanner({
  isOffline,
  onRetry,
  message = "Offline Mode: Showing cached content.",
}: OfflineBannerProps) {
  if (!isOffline) return null;

  return (
    <View style={styles.bannerContainer}>
      <View style={styles.contentRow}>
        <WifiOff color={colors.neutral.white} size={16} />
        <Text style={styles.bannerText}>{message}</Text>
      </View>
      {onRetry && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry} activeOpacity={0.8}>
          <RefreshCw color={colors.neutral.white} size={12} />
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bannerContainer: {
    backgroundColor: "#1e293b",
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  bannerText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "600",
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  retryText: {
    color: colors.neutral.white,
    fontSize: 11,
    fontWeight: "bold",
  },
});
