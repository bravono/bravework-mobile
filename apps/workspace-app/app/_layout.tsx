import React, { useEffect } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { Slot, useRouter, useSegments } from "expo-router";
import { AuthProvider, useAuth } from "../context/auth";
import { colors } from "@bravework/theme";
import { initMobileObservability, logger } from "@bravework/api-client";

// Initialize centralized mobile observability and logging
initMobileObservability({
  appName: "workspace-app",
  environment: process.env.NODE_ENV || "development",
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
});

function ProtectedLayout() {
  const { user, isLoading, pendingAction } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    // Check if the user is currently on an authentication route
    const inAuthGroup = segments[0] === "auth";

    if (user && inAuthGroup) {
      // Redirect authenticated users from auth group to tabs or saved pending intent tab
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
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  // Render the matching slot screen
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
    backgroundColor: colors.neutral.white,
  },
});
