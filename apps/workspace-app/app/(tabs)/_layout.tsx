import { Tabs } from "expo-router";
import React from "react";
import { colors } from "@bravework/theme";
import { Briefcase, GraduationCap, Laptop, Wifi } from "lucide-react-native";

export default function TabLayout() {
  return (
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
        },
        headerTintColor: colors.neutral.white,
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Projects",
          tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} />,
          headerTitle: "Bravework Projects",
        }}
      />
      <Tabs.Screen
        name="hub"
        options={{
          title: "Hub & Wi-Fi",
          tabBarIcon: ({ color, size }) => <Wifi color={color} size={size} />,
          headerTitle: "Bravework Hub & Lounge",
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: "Academy",
          tabBarIcon: ({ color, size }) => <GraduationCap color={color} size={size} />,
          headerTitle: "Bravework Academy",
        }}
      />
      <Tabs.Screen
        name="rentals"
        options={{
          title: "Rentals",
          tabBarIcon: ({ color, size }) => <Laptop color={color} size={size} />,
          headerTitle: "Rentals Marketplace",
        }}
      />
    </Tabs>
  );
}

