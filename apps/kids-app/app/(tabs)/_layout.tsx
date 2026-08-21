import { Tabs } from "expo-router";
import React from "react";
import { colors } from "@bravework/theme";
import { PlayCircle, Map, Lock } from "lucide-react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.kids.accent,
        tabBarInactiveTintColor: colors.neutral.gray500,
        tabBarStyle: {
          borderTopWidth: 2,
          borderTopColor: colors.kids.pinkLight,
          backgroundColor: colors.neutral.white,
          height: 64,
          paddingBottom: 8,
        },
        headerStyle: {
          backgroundColor: colors.kids.bg,
          borderBottomWidth: 4,
          borderBottomColor: colors.kids.pinkLight,
        },
        headerTintColor: colors.neutral.black,
        headerTitleStyle: {
          fontWeight: "900",
          fontSize: 22,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Episodes",
          tabBarIcon: ({ color, size }) => <PlayCircle color={color} size={size + 4} />,
          headerTitle: "Bravework Kids 🍎",
        }}
      />
      <Tabs.Screen
        name="roadmap"
        options={{
          title: "Roadmap",
          tabBarIcon: ({ color, size }) => <Map color={color} size={size + 4} />,
          headerTitle: "Learning Adventure Map 🗺️",
        }}
      />
      <Tabs.Screen
        name="parents"
        options={{
          title: "Parents",
          tabBarIcon: ({ color, size }) => <Lock color={color} size={size + 4} />,
          headerTitle: "Parents Dashboard 🔒",
        }}
      />
    </Tabs>
  );
}
