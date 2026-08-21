import React from "react";
import { ScrollView, Text, StyleSheet, TouchableOpacity, View } from "react-native";
import { colors } from "@bravework/theme";
import {
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  FileText,
  Gift,
  Laptop,
  CalendarCheck,
  Wallet,
  Users,
  Bell,
} from "lucide-react-native";
import { DashboardModule } from "../../types/dashboard";

interface ModuleTabsProps {
  activeModule: DashboardModule;
  onSelectModule: (module: DashboardModule) => void;
  unreadCount?: number;
  roles?: string[];
}

interface TabItem {
  id: DashboardModule;
  label: string;
  icon: any;
  allowedRoles: string[]; // "any", "student", "client", "instructor", "admin"
}

const ALL_TABS: TabItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, allowedRoles: ["any"] },
  { id: "orders", label: "Orders", icon: Briefcase, allowedRoles: ["any"] },
  { id: "courses", label: "Courses", icon: GraduationCap, allowedRoles: ["student", "instructor", "admin"] },
  { id: "offers", label: "Offers", icon: Gift, allowedRoles: ["client", "admin"] },
  { id: "invoices", label: "Finance", icon: FileText, allowedRoles: ["client", "student", "admin"] },
  { id: "rentals", label: "My Listings", icon: Laptop, allowedRoles: ["any"] },
  { id: "bookings", label: "Bookings", icon: CalendarCheck, allowedRoles: ["any"] },
  { id: "wallet", label: "Wallet", icon: Wallet, allowedRoles: ["any"] },
  { id: "referrals", label: "Referrals", icon: Users, allowedRoles: ["any"] },
  { id: "notifications", label: "Notifications", icon: Bell, allowedRoles: ["any"] },
];

export default function ModuleTabs({
  activeModule,
  onSelectModule,
  unreadCount = 0,
  roles = [],
}: ModuleTabsProps) {
  const normalizedRoles = (roles || []).map((r) => r.toLowerCase());

  // Filter tabs based on user roles
  const visibleTabs = ALL_TABS.filter((tab) => {
    if (tab.allowedRoles.includes("any")) return true;
    if (normalizedRoles.length === 0) return true; // fallback if no specific roles set
    return tab.allowedRoles.some((role) => normalizedRoles.includes(role));
  });

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {visibleTabs.map((tab) => {
          const isActive = activeModule === tab.id;
          const IconComponent = tab.icon;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
              onPress={() => onSelectModule(tab.id)}
              activeOpacity={0.7}
            >
              <IconComponent
                color={isActive ? colors.neutral.white : colors.neutral.gray500}
                size={16}
              />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label}
              </Text>
              {tab.id === "notifications" && unreadCount > 0 && (
                <View
                  style={[
                    styles.tabBadge,
                    isActive ? styles.tabBadgeActive : styles.tabBadgeInactive,
                  ]}
                >
                  <Text style={styles.tabBadgeText}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.neutral.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    alignItems: "center",
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
  },
  tabButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    shadowColor: colors.primary.DEFAULT,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray900,
  },
  tabTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  tabBadge: {
    borderRadius: 10,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 2,
  },
  tabBadgeActive: {
    backgroundColor: colors.tertiary.DEFAULT,
  },
  tabBadgeInactive: {
    backgroundColor: colors.status.danger,
  },
  tabBadgeText: {
    color: colors.neutral.white,
    fontSize: 9,
    fontWeight: "bold",
  },
});
