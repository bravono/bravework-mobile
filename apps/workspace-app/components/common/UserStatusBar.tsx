import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import { User, ChevronRight, LayoutDashboard } from "lucide-react-native";
import { useRouter } from "expo-router";

interface UserStatusBarProps {
  user: any;
}

export default function UserStatusBar({ user }: UserStatusBarProps) {
  const router = useRouter();

  if (!user) {
    return null;
  }

  const displayName =
    user.name ||
    user.fullName ||
    (user.email ? user.email.split("@")[0] : "Member");

  return (
    <View style={styles.statusBarContainer}>
      <View style={styles.userInfo}>
        <View style={styles.avatarCircle}>
          <User color={colors.primary.DEFAULT} size={14} />
        </View>
        <Text style={styles.greetingText}>
          Signed in as <Text style={styles.userNameText}>{displayName}</Text>
        </Text>
      </View>

      <TouchableOpacity
        style={styles.dashboardBtn}
        onPress={() => router.push("/(tabs)/" as any)}
        activeOpacity={0.8}
      >
        <LayoutDashboard color={colors.secondary.DEFAULT} size={13} />
        <Text style={styles.dashboardBtnText}>Dashboard</Text>
        <ChevronRight color={colors.secondary.DEFAULT} size={13} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  statusBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f0fdf4",
    borderBottomWidth: 1,
    borderBottomColor: "#bbf7d0",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  avatarCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#dcfce7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  greetingText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  userNameText: {
    fontWeight: "700",
    color: colors.secondary.DEFAULT,
  },
  dashboardBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    gap: 4,
  },
  dashboardBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.secondary.DEFAULT,
  },
});
