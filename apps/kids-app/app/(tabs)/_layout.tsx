import { Tabs } from "expo-router";
import React from "react";
import { Platform, View } from "react-native";
import { colors, BraveworkLogo } from "@bravework/theme";
import { Home, BookOpen, Laptop, Users, Lock } from "lucide-react-native";
import FloatingAIAssistantButton from "../../components/FloatingAIAssistantButton";

export default function TabLayout() {
  return (
    <View style={{ flex: 1 }}>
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
          height: Platform.OS === "ios" ? 104 : 76,
        },
        headerTitleAlign: "center",
        headerTintColor: colors.neutral.black,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <Home color={color} size={size + 4} />,
          headerTitle: () => <BraveworkLogo variant="green" size={56} />,
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: "Learn",
          tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size + 4} />,
          headerTitle: () => <BraveworkLogo variant="green" size={56} />,
        }}
      />
      <Tabs.Screen
        name="rentals"
        options={{
          title: "Rentals",
          tabBarIcon: ({ color, size }) => <Laptop color={color} size={size + 4} />,
          headerTitle: () => <BraveworkLogo variant="green" size={56} />,
        }}
      />
      <Tabs.Screen
        name="hub"
        options={{
          title: "Hub",
          tabBarIcon: ({ color, size }) => <Users color={color} size={size + 4} />,
          headerTitle: () => <BraveworkLogo variant="green" size={56} />,
        }}
      />
      <Tabs.Screen
        name="parents"
        options={{
          title: "Parents",
          tabBarIcon: ({ color, size }) => <Lock color={color} size={size + 4} />,
          headerTitle: () => <BraveworkLogo variant="green" size={56} />,
        }}
      />
    </Tabs>
      <FloatingAIAssistantButton />
    </View>
  );
}
