import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { colors, BraveworkLogo } from "@bravework/theme";
import { Bell, ShieldCheck, User } from "lucide-react-native";
import { UserProfile } from "../../types/dashboard";

interface DashboardHeaderProps {
  profile: UserProfile | null;
  user?: any;
  unreadNotificationsCount: number;
  onNotificationsPress: () => void;
  onProfilePress: () => void;
}

export default function DashboardHeader({
  profile,
  user,
  unreadNotificationsCount,
  onNotificationsPress,
  onProfilePress,
}: DashboardHeaderProps) {
  const displayName = profile?.fullName || user?.name || user?.fullName || (user?.email ? user.email.split("@")[0] : "Creator");
  const firstName = displayName.split(" ")[0];

  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity style={styles.profileRow} onPress={onProfilePress} activeOpacity={0.8}>
        <View style={styles.avatarWrapper}>
          {profile?.profileImage ? (
            <Image source={{ uri: profile.profileImage }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarFallback}>
              <User color={colors.neutral.white} size={20} />
            </View>
          )}
          {profile?.isVerified && (
            <View style={styles.verifiedBadge}>
              <ShieldCheck color={colors.neutral.white} size={12} />
            </View>
          )}
        </View>
        <View style={styles.greetingCol}>
          <Text style={styles.welcomeSub}>Welcome back,</Text>
          <Text style={styles.userName} numberOfLines={1}>
            {firstName}
          </Text>
        </View>
      </TouchableOpacity>

      <BraveworkLogo variant="white" size={36} style={styles.headerLogo} />

      <TouchableOpacity
        style={styles.bellButton}
        onPress={onNotificationsPress}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Bell color={colors.neutral.white} size={22} />
        {unreadNotificationsCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>
              {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: colors.secondary.DEFAULT,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 16,
  },
  avatarWrapper: {
    position: "relative",
    marginRight: 12,
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.neutral.white,
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.secondary.light,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.neutral.white,
  },
  verifiedBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.neutral.white,
  },
  greetingCol: {
    flex: 1,
  },
  welcomeSub: {
    fontSize: 12,
    color: colors.neutral.gray200,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  headerLogo: {
    opacity: 0.9,
  },
  unreadBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: colors.tertiary.DEFAULT,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.secondary.DEFAULT,
  },
  unreadBadgeText: {
    color: colors.neutral.white,
    fontSize: 10,
    fontWeight: "bold",
  },
});
