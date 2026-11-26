import React, { useEffect } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { Slot, useRouter, useSegments } from "expo-router";
import { AuthProvider, useAuth } from "../context/auth";
import { colors } from "@bravework/theme";
import { initMobileObservability, logger } from "@bravework/api-client";

// Initialize centralized mobile observability and logging
initMobileObservability({
  appName: "kids-app",
  environment: process.env.NODE_ENV || "development",
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
});

function ProtectedLayout() {
  const { user, isLoading, pendingAction } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    logger.debug("[ProtectedLayout] State check", { user: user?.email, isLoading, segments });
    if (isLoading) return;

    const inAuthGroup = segments[0] === "auth";

    if (user && inAuthGroup) {
      // Redirect authenticated user away from login to tabs or saved pending intent
      logger.info("[ProtectedLayout] Redirecting authenticated user to tabs", {
        targetTab: pendingAction?.targetTab || "index",
      });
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
