import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { colors } from "@bravework/theme";
import { Bell, ShieldCheck, User, LogOut, Shield } from "lucide-react-native";
import { UserProfile } from "../../types/dashboard";
import { isUserAdmin, resolveUserPrimaryRole } from "../../utils/roleUtils";

interface DashboardHeaderProps {
  profile: UserProfile | null;
  user?: any;
  unreadNotificationsCount: number;
  onNotificationsPress: () => void;
  onProfilePress: () => void;
  onSignOut?: () => void;
}

export default function DashboardHeader({
  profile,
  user,
  unreadNotificationsCount,
  onNotificationsPress,
  onProfilePress,
  onSignOut,
}: DashboardHeaderProps) {
  const displayName = profile?.fullName || user?.name || user?.fullName || (user?.email ? user.email.split("@")[0] : "Creator");
  const firstName = displayName.split(" ")[0];
  const isAdmin = isUserAdmin(user);
  const primaryRole = resolveUserPrimaryRole(user?.roles);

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
          <View style={styles.greetingSubRow}>
            <Text style={styles.welcomeSub}>Welcome back,</Text>
            {isAdmin ? (
              <View style={styles.adminBadge}>
                <Shield color="#86efac" size={10} />
                <Text style={styles.adminBadgeText}>Admin</Text>
              </View>
            ) : primaryRole !== "Member" ? (
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>{primaryRole}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.userName} numberOfLines={1}>
            {firstName}
          </Text>
        </View>
      </TouchableOpacity>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.bellButton}
          onPress={onNotificationsPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="Notifications"
        >
          <Bell color={colors.neutral.white} size={20} />
          {unreadNotificationsCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>
                {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {onSignOut && (
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={onSignOut}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Sign Out"
            accessibilityRole="button"
            testID="dashboard-logout-button"
          >
            <LogOut color={colors.neutral.white} size={18} />
          </TouchableOpacity>
        )}
      </View>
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
    marginRight: 10,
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
  greetingSubRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  welcomeSub: {
    fontSize: 12,
    color: colors.neutral.gray200,
  },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(34, 197, 94, 0.2)",
    borderColor: "rgba(134, 239, 172, 0.6)",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  adminBadgeText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#86efac",
    textTransform: "uppercase",
  },
  roleBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  roleBadgeText: {
    fontSize: 9,
    fontWeight: "bold",
    color: colors.neutral.white,
    textTransform: "uppercase",
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bellButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  logoutButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(239, 68, 68, 0.25)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.5)",
    alignItems: "center",
    justifyContent: "center",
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
