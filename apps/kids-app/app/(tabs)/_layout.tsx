import { Tabs } from "expo-router";
import React from "react";
import { colors } from "@bravework/theme";
import { Home, BookOpen, Laptop, Users, Lock } from "lucide-react-native";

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
          title: "Home",
          tabBarIcon: ({ color, size }) => <Home color={color} size={size + 4} />,
          headerTitle: "Bravework Kids",
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: "Learn",
          tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size + 4} />,
          headerTitle: "Learning Adventure",
        }}
      />
      <Tabs.Screen
        name="rentals"
        options={{
          title: "Rentals",
          tabBarIcon: ({ color, size }) => <Laptop color={color} size={size + 4} />,
          headerTitle: "Creative Rentals",
        }}
      />
      <Tabs.Screen
        name="hub"
        options={{
          title: "Hub",
          tabBarIcon: ({ color, size }) => <Users color={color} size={size + 4} />,
          headerTitle: "Kids Creative Hub",
        }}
      />
      <Tabs.Screen
        name="parents"
        options={{
          title: "Parents",
          tabBarIcon: ({ color, size }) => <Lock color={color} size={size + 4} />,
          headerTitle: "Parents Dashboard",
        }}
      />
    </Tabs>
  );
}
