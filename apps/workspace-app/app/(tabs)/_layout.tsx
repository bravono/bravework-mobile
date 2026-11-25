import { Tabs } from "expo-router";
import React from "react";
import { View, Platform } from "react-native";
import { colors, BraveworkLogo } from "@bravework/theme";
import {
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  Laptop,
  Wifi,
} from "lucide-react-native";
import FloatingAIAssistantButton from "../../components/common/FloatingAIAssistantButton";

// Expo Router picks the initial tab from the URL (the route group's index), not a prop.
// SDK 58's tab navigator no longer accepts an initialRouteName prop.
export default function TabLayout() {
  return (
    <View style={{ flex: 1 }}>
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
      {/* 1. Studio */}
      <Tabs.Screen
        name="studio"
        options={{
          title: "Studio",
          headerTitle: () => <BraveworkLogo variant="white" size={56} />,
          tabBarIcon: ({ color, size }) => (
            <Briefcase color={color} size={size} />
          ),
        }}
      />

      {/* 2. Academy */}
      <Tabs.Screen
        name="learn"
        options={{
          title: "Academy",
          headerTitle: () => <BraveworkLogo variant="white" size={56} />,
          tabBarIcon: ({ color, size }) => (
            <GraduationCap color={color} size={size} />
          ),
        }}
      />

      {/* 3. Rentals */}
      <Tabs.Screen
        name="rentals"
        options={{
          title: "Rentals",
          headerTitle: () => <BraveworkLogo variant="white" size={56} />,
          tabBarIcon: ({ color, size }) => (
            <Laptop color={color} size={size} />
          ),
        }}
      />

      {/* 4. Hub & Wi-Fi */}
      <Tabs.Screen
        name="hub"
        options={{
          title: "Hub & Wi-Fi",
          headerTitle: () => <BraveworkLogo variant="white" size={56} />,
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
  </View>
  );
}
