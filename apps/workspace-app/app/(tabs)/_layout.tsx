import { Tabs } from "expo-router";
import React from "react";
import { View } from "react-native";
import { colors } from "@bravework/theme";
import {
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  Laptop,
  Wifi,
} from "lucide-react-native";
import FloatingAIAssistantButton from "../../components/common/FloatingAIAssistantButton";

export default function TabLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs
      initialRouteName="studio"
      screenOptions={{
        tabBarActiveTintColor: colors.primary.DEFAULT,
        tabBarInactiveTintColor: colors.neutral.gray500,
        tabBarStyle: {
          borderTopColor: colors.neutral.gray200,
          backgroundColor: colors.neutral.white,
        },
        headerStyle: {
          backgroundColor: colors.secondary.DEFAULT,
        },
        headerTintColor: colors.neutral.white,
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      {/* 1. Studio */}
      <Tabs.Screen
        name="studio"
        options={{
          title: "Studio",
          headerTitle: "Bravework Studio",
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
          headerTitle: "Bravework Academy",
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
          headerTitle: "Rentals Marketplace",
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
          headerTitle: "Bravework Hub & Lounge",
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
