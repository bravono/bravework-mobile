import { Tabs } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { colors, BraveworkLogo } from "@bravework/theme";
import {
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  Laptop,
  Wifi,
} from "lucide-react-native";
import FloatingAIAssistantButton from "../../components/common/FloatingAIAssistantButton";
import { StickyFooterContext } from "../../components/common/StickyFooterContext";
import { withStickyFooterHeight, type StickyFooterHeights } from "../../utils/floatingLayout";

// One section badge per tab, rendered next to the logo in the header bar
// instead of inside each screen's hero.
const TAB_BADGES: Record<string, string> = {
  studio: "Professional Digital Solutions",
  learn: "Bravework Academy",
  rentals: "Hardware & Space Rentals",
  hub: "Hub & Lounge",
  index: "Member Academy",
};

function HeaderBrand({ badge }: { badge: string }) {
  return (
    <View style={styles.headerBrandRow}>
      <BraveworkLogo variant="white" size={44} />
      <View style={styles.headerBadge}>
        <Text style={styles.headerBadgeText} numberOfLines={1}>
          {badge}
        </Text>
      </View>
    </View>
  );
}

// Expo Router picks the initial tab from the URL (the route group's index), not a prop.
// SDK 58's tab navigator no longer accepts an initialRouteName prop.
export default function TabLayout() {
  // Sticky bottom footers report their heights here (Studio's "Ready to build
  // your vision?", Academy's "Ready to accelerate your career?"), so the Ask AI
  // pill can sit above them instead of covering their button.
  const [footerHeights, setFooterHeights] = useState<StickyFooterHeights>({});

  const setStickyFooterHeight = useCallback((tabName: string, height: number) => {
    setFooterHeights((previous) => {
      const next = withStickyFooterHeight(previous, tabName, height);
      const keys = Object.keys(next);
      const same =
        keys.length === Object.keys(previous).length &&
        keys.every((key) => previous[key] === next[key]);
      return same ? previous : next;
    });
  }, []);

  const stickyFooterValue = useMemo(
    () => ({ heights: footerHeights, setStickyFooterHeight }),
    [footerHeights, setStickyFooterHeight]
  );

  return (
    <View style={{ flex: 1 }}>
      <StickyFooterContext.Provider value={stickyFooterValue}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary.DEFAULT,
          tabBarInactiveTintColor: colors.neutral.gray500,
          tabBarStyle: {
            borderTopColor: colors.neutral.gray200,
            backgroundColor: colors.neutral.white,
          },
          headerStyle: {
            backgroundColor: colors.secondary.DEFAULT,
            height: Platform.OS === "ios" ? 104 : 76,
          },
          headerTitleAlign: "center",
          headerTintColor: colors.neutral.white,
        }}
      >
        {/* 1. Academy — leads the app */}
        <Tabs.Screen
          name="learn"
          options={{
            title: "Academy",
            headerTitle: () => <HeaderBrand badge={TAB_BADGES.learn} />,
            tabBarIcon: ({ color, size }) => (
              <GraduationCap color={color} size={size} />
            ),
          }}
        />

        {/* 2. Rentals */}
        <Tabs.Screen
          name="rentals"
          options={{
            title: "Rentals",
            headerTitle: () => <HeaderBrand badge={TAB_BADGES.rentals} />,
            tabBarIcon: ({ color, size }) => (
              <Laptop color={color} size={size} />
            ),
          }}
        />

        {/* 3. Studio — centred in the bottom menu */}
        <Tabs.Screen
          name="studio"
          options={{
            title: "Studio",
            headerTitle: () => <HeaderBrand badge={TAB_BADGES.studio} />,
            tabBarIcon: ({ color, size }) => (
              <Briefcase color={color} size={size} />
            ),
          }}
        />

        {/* 4. Hub & Wi-Fi */}
        <Tabs.Screen
          name="hub"
          options={{
            title: "Hub & Wi-Fi",
            headerTitle: () => <HeaderBrand badge={TAB_BADGES.hub} />,
            tabBarIcon: ({ color, size }) => (
              <Wifi color={color} size={size} />
            ),
          }}
        />

        {/* 5. Dashboard (positioned last in the bottom menu) */}
        <Tabs.Screen
          name="index"
          options={{
            title: "Dashboard",
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <LayoutDashboard color={color} size={size} />
            ),
          }}
        />
      </Tabs>
      <FloatingAIAssistantButton />
      </StickyFooterContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerBadge: {
    maxWidth: 190,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(134, 239, 172, 0.5)",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  headerBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#86efac",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
});
