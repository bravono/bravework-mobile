import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  ShieldCheck,
  AlertCircle,
  Clock,
  Edit3,
  Briefcase,
  GraduationCap,
  CalendarCheck,
  Wallet,
  Phone,
  Building,
  Calendar,
  Zap,
  Sparkles,
  LogOut,
  Shield,
} from "lucide-react-native";
import AICustomerServiceModal from "../common/AICustomerServiceModal";
import { UserProfile, DashboardModule } from "../../types/dashboard";
import { formatNaira, formatDate } from "../../utils/formatters";

interface OverviewSectionProps {
  profile: UserProfile | null;
  ordersCount: number;
  coursesCount: number;
  bookingsCount: number;
  walletBalanceKobo: number;
  isAdmin?: boolean;
  onVerifyPress: () => void;
  onEditProfilePress: () => void;
  onNavigateModule: (module: DashboardModule) => void;
  onSignOut?: () => void;
}

export default function OverviewSection({
  profile,
  ordersCount,
  coursesCount,
  bookingsCount,
  walletBalanceKobo,
  isAdmin = false,
  onVerifyPress,
  onEditProfilePress,
  onNavigateModule,
  onSignOut,
}: OverviewSectionProps) {
  const isVerified = profile?.isVerified ?? false;
  const isVerificationPending = Boolean(profile?.verificationSubmittedAt && !isVerified);
  const hasHardwareDiscount =
    profile?.hardwareDiscountExpiry &&
    new Date(profile.hardwareDiscountExpiry) > new Date();

  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  return (
    <View style={styles.container}>
      {/* Administrator Status Banner */}
      {isAdmin && (
        <View style={styles.adminBanner} testID="admin-workspace-banner">
          <View style={styles.adminBannerIconWrapper}>
            <Shield color="#15803d" size={20} />
          </View>
          <View style={styles.adminBannerTextCol}>
            <Text style={styles.adminBannerTitle}>Admin Workspace Active</Text>
            <Text style={styles.adminBannerSubtitle}>
              You have administrator privileges for menu items, Wi-Fi passes, and custom offers.
            </Text>
          </View>
        </View>
      )}

      {/* Verification Status Banner */}
      {!isVerified && (
        <View
          style={[
            styles.verificationBanner,
            isVerificationPending
              ? styles.verificationBannerPending
              : styles.verificationBannerRequired,
          ]}
        >
          {isVerificationPending ? (
            <Clock color="#b45309" size={20} />
          ) : (
            <AlertCircle color="#b91c1c" size={20} />
          )}
          <View style={styles.bannerTextCol}>
            <Text
              style={[
                styles.bannerTitle,
                isVerificationPending
                  ? styles.bannerTitlePending
                  : styles.bannerTitleRequired,
              ]}
            >
              {isVerificationPending ? "Verification Pending" : "Verification Required"}
            </Text>
            <Text
              style={[
                styles.bannerSubtitle,
                isVerificationPending
                  ? styles.bannerSubtitlePending
                  : styles.bannerSubtitleRequired,
              ]}
            >
              {isVerificationPending
                ? "Our team is currently reviewing your ID documents."
                : "Verify your identity to unlock device listings and rentals."}
            </Text>
          </View>
          {!isVerificationPending && (
            <TouchableOpacity style={styles.verifyButton} onPress={onVerifyPress}>
              <Text style={styles.verifyButtonText}>Verify</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Hardware Discount Banner */}
      {hasHardwareDiscount && (
        <View style={styles.discountBanner}>
          <Zap color={colors.primary.DEFAULT} size={20} />
          <View style={styles.bannerTextCol}>
            <Text style={styles.discountTitle}>Hardware Discount Active</Text>
            <Text style={styles.discountSubtitle}>
              10% Off Rentals until {formatDate(profile?.hardwareDiscountExpiry)}
            </Text>
          </View>
        </View>
      )}

      {/* Quick Metrics Grid */}
      <View style={styles.metricsGrid}>
        <TouchableOpacity
          style={styles.metricCard}
          onPress={() => onNavigateModule("orders")}
          activeOpacity={0.8}
        >
          <View style={[styles.metricIconBox, { backgroundColor: "#eff6ff" }]}>
            <Briefcase color="#2563eb" size={20} />
          </View>
          <Text style={styles.metricValue}>{ordersCount}</Text>
          <Text style={styles.metricLabel}>Studio Orders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.metricCard}
          onPress={() => onNavigateModule("courses")}
          activeOpacity={0.8}
        >
          <View style={[styles.metricIconBox, { backgroundColor: "#ecfdf5" }]}>
            <GraduationCap color={colors.primary.DEFAULT} size={20} />
          </View>
          <Text style={styles.metricValue}>{coursesCount}</Text>
          <Text style={styles.metricLabel}>Courses Enrolled</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.metricCard}
          onPress={() => onNavigateModule("bookings")}
          activeOpacity={0.8}
        >
          <View style={[styles.metricIconBox, { backgroundColor: "#fffbeb" }]}>
            <CalendarCheck color="#d97706" size={20} />
          </View>
          <Text style={styles.metricValue}>{bookingsCount}</Text>
          <Text style={styles.metricLabel}>Total Bookings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.metricCard}
          onPress={() => onNavigateModule("wallet")}
          activeOpacity={0.8}
        >
          <View style={[styles.metricIconBox, { backgroundColor: "#f5f3ff" }]}>
            <Wallet color="#7c3aed" size={20} />
          </View>
          <Text style={styles.metricValue}>{formatNaira(walletBalanceKobo)}</Text>
          <Text style={styles.metricLabel}>Withdrawable</Text>
        </TouchableOpacity>
      </View>

      {/* Profile Details Card */}
      <View style={styles.profileCard}>
        <View style={styles.profileCardHeader}>
          <View style={styles.profileMainRow}>
            {profile?.profileImage ? (
              <Image source={{ uri: profile.profileImage }} style={styles.profilePic} />
            ) : (
              <View style={styles.profilePicPlaceholder}>
                <Text style={styles.profilePicInitial}>
                  {(profile?.fullName || "B").charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.profileInfoText}>
              <View style={styles.nameRow}>
                <Text style={styles.profileFullName} numberOfLines={1}>
                  {profile?.fullName || "Creative Member"}
                </Text>
                {isVerified && <ShieldCheck color={colors.primary.DEFAULT} size={16} />}
              </View>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {profile?.email || "No email on record"}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.editProfileIconBtn} onPress={onEditProfilePress}>
            <Edit3 color={colors.primary.DEFAULT} size={18} />
          </TouchableOpacity>
        </View>

        {profile?.bio ? (
          <Text style={styles.bioText}>{profile.bio}</Text>
        ) : (
          <Text style={styles.bioPlaceholder}>
            No bio provided. Tap Edit Profile to add a summary of your experience.
          </Text>
        )}

        <View style={styles.profileMetaList}>
          <View style={styles.metaRow}>
            <Building color={colors.neutral.gray500} size={16} />
            <Text style={styles.metaLabel}>Company:</Text>
            <Text style={styles.metaValue}>{profile?.companyName || "Independent"}</Text>
          </View>

          <View style={styles.metaRow}>
            <Phone color={colors.neutral.gray500} size={16} />
            <Text style={styles.metaLabel}>Phone:</Text>
            <Text style={styles.metaValue}>{profile?.phone || "Not set"}</Text>
          </View>

          <View style={styles.metaRow}>
            <Calendar color={colors.neutral.gray500} size={16} />
            <Text style={styles.metaLabel}>Joined:</Text>
            <Text style={styles.metaValue}>{formatDate(profile?.memberSince)}</Text>
          </View>
        </View>
      </View>

      {/* AI Assistant Support Card */}
      <View style={styles.aiSupportCard}>
        <View style={styles.aiSupportHeader}>
          <View style={styles.aiSupportIconBox}>
            <Sparkles color={colors.tertiary.DEFAULT} size={22} />
          </View>
          <View style={styles.aiSupportTitleCol}>
            <Text style={styles.aiSupportTitle}>Bravework AI Assistant</Text>
            <Text style={styles.aiSupportSubtitle}>
              Get instant project advice, Academy course guidance, and service recommendations.
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.aiSupportButton}
          onPress={() => setIsAIChatOpen(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.aiSupportButtonText}>Chat with AI Support</Text>
        </TouchableOpacity>
      </View>

      {/* Sign Out Action Button */}
      {onSignOut && (
        <TouchableOpacity
          style={styles.signOutButton}
          onPress={onSignOut}
          activeOpacity={0.8}
          accessibilityLabel="Sign Out of Workspace"
          accessibilityRole="button"
          testID="overview-signout-btn"
        >
          <LogOut color="#dc2626" size={16} />
          <Text style={styles.signOutButtonText}>Sign Out of Workspace</Text>
        </TouchableOpacity>
      )}

      <AICustomerServiceModal
        visible={isAIChatOpen}
        onClose={() => setIsAIChatOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  adminBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    gap: 12,
    backgroundColor: "#f0fdf4",
    borderColor: "#bbf7d0",
  },
  adminBannerIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#dcfce7",
    alignItems: "center",
    justifyContent: "center",
  },
  adminBannerTextCol: {
    flex: 1,
  },
  adminBannerTitle: {
    fontSize: 13,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: "#166534",
  },
  adminBannerSubtitle: {
    fontSize: 12,
    marginTop: 2,
    color: "#15803d",
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },
  signOutButtonText: {
    color: "#dc2626",
    fontWeight: "700",
    fontSize: 14,
  },
  verificationBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    gap: 12,
  },
  verificationBannerRequired: {
    backgroundColor: "#fef2f2",
    borderColor: "#fecaca",
  },
  verificationBannerPending: {
    backgroundColor: "#fffbeb",
    borderColor: "#fef3c7",
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  bannerTitleRequired: {
    color: "#991b1b",
  },
  bannerTitlePending: {
    color: "#92400e",
  },
  bannerSubtitle: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  bannerSubtitleRequired: {
    color: "#b91c1c",
  },
  bannerSubtitlePending: {
    color: "#b45309",
  },
  verifyButton: {
    backgroundColor: "#dc2626",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  verifyButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  discountBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ecfdf5",
    borderWidth: 1,
    borderColor: "#a7f3d0",
    padding: 12,
    borderRadius: 14,
    marginBottom: 16,
    gap: 10,
  },
  discountTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  discountSubtitle: {
    fontSize: 12,
    color: "#065f46",
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: colors.neutral.white,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  metricIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  profileCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  profileCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  profileMainRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  profilePic: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  profilePicPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.secondary.light,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  profilePicInitial: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  profileInfoText: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  profileFullName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  profileEmail: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  editProfileIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  bioText: {
    fontSize: 13,
    color: colors.neutral.gray700,
    lineHeight: 18,
    marginBottom: 16,
  },
  bioPlaceholder: {
    fontSize: 13,
    color: colors.neutral.gray500,
    fontStyle: "italic",
    marginBottom: 16,
  },
  profileMetaList: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 12,
    gap: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaLabel: {
    fontSize: 12,
    color: colors.neutral.gray500,
    fontWeight: "600",
    width: 70,
  },
  metaValue: {
    fontSize: 12,
    color: colors.neutral.gray900,
    fontWeight: "bold",
    flex: 1,
  },
  aiSupportCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  aiSupportHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  aiSupportIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(249, 115, 22, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  aiSupportTitleCol: {
    flex: 1,
  },
  aiSupportTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  aiSupportSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray600,
    marginTop: 2,
    lineHeight: 16,
  },
  aiSupportButton: {
    backgroundColor: colors.secondary.DEFAULT,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  aiSupportButtonText: {
    color: colors.neutral.white,
    fontSize: 13,
    fontWeight: "bold",
  },
});
