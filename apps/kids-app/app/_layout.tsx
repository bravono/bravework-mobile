import React, { useEffect } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { Slot, useRouter, useSegments } from "expo-router";
import { AuthProvider, useAuth } from "../context/auth";
import { colors } from "@bravework/theme";

function ProtectedLayout() {
  const { user, isLoading, pendingAction } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    console.log("[ProtectedLayout] State check:", { user, isLoading, segments });
    if (isLoading) return;

    const inAuthGroup = segments[0] === "auth";
    console.log("[ProtectedLayout] Redirect logic:", { inAuthGroup, userExists: !!user });

    if (user && inAuthGroup) {
      // Redirect authenticated user away from login to tabs or saved pending intent
      console.log("[ProtectedLayout] Redirecting to tabs");
      if (pendingAction?.targetTab) {
        const routePath = pendingAction.targetTab === "index" ? "/(tabs)" : `/(tabs)/${pendingAction.targetTab}`;
        router.replace(routePath as any);
      } else {
        router.replace("/(tabs)");
      }
    }
  }, [user, isLoading, segments, router, pendingAction]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.kids.accent} />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ProtectedLayout />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.kids.bg,
  },
});
