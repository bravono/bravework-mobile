import React, { createContext, useContext, useState, useEffect } from "react";
import Constants from "expo-constants";
import { ApiClient, logger, sentryBridge } from "@bravework/api-client";
import { useRouter } from "expo-router";

import { Platform } from "react-native";

// Dynamically resolve backend host IP for physical device testing or fallback to local port
const getBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    console.log(`[ApiClient BaseUrl] Using EXPO_PUBLIC_API_URL: ${process.env.EXPO_PUBLIC_API_URL}`);
    return process.env.EXPO_PUBLIC_API_URL;
  }
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(":")[0];
    if (ip && ip !== "localhost" && ip !== "127.0.0.1") {
      const url = `http://${ip}:3000`;
      console.log(`[ApiClient BaseUrl] Derived from hostUri (${hostUri}): ${url}`);
      return url;
    }
  }
  if (Platform.OS === "android") {
    console.log("[ApiClient BaseUrl] Android platform detected, using Android host alias: http://10.0.2.2:3000");
    return "http://10.0.2.2:3000";
  }
  console.log("[ApiClient BaseUrl] Defaulting to: http://localhost:3000");
  return "http://localhost:3000";
};

export interface PendingAction {
  type: "enroll_course" | "book_hardware" | "studio_brief" | "list_device" | "claim_wifi" | "academy_application" | "view_reservations";
  title: string;
  payload: Record<string, any>;
  targetTab?: "studio" | "learn" | "rentals" | "hub" | "index";
}

interface AuthContextType {
  user: any | null;
  isLoading: boolean;
  signIn: (credentials: Record<string, string>) => Promise<void>;
  signUp: (userData: Record<string, any>) => Promise<any>;
  verifyOtp: (email: string, otp: string, password?: string) => Promise<void>;
  signOut: () => Promise<void>;
  apiClient: ApiClient;
  pendingAction: PendingAction | null;
  setPendingAction: (action: PendingAction | null) => void;
  promptAuthWithIntent: (action: PendingAction) => void;
  clearPendingAction: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(() => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const data = window.localStorage.getItem("bravework_user");
        if (data) {
          console.log("[Workspace Auth] Restored user from localStorage on init:", data);
          return JSON.parse(data);
        }
      }
    } catch (e) {
      console.warn("[Workspace Auth] Failed to restore user from localStorage:", e);
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const router = useRouter();

  // Initialize the API client pointing to the derived backend address
  const apiClient = React.useMemo(() => {
    return new ApiClient({
      baseUrl: getBaseUrl(),
    });
  }, []);

  // Synchronize authenticated user with Sentry
  useEffect(() => {
    if (user) {
      sentryBridge.setUser({
        id: user.id || user.sub,
        email: user.email,
        username: user.name || user.fullName,
      });
    } else {
      sentryBridge.setUser(null);
    }
  }, [user]);

  // Poll for active session on boot
  useEffect(() => {
    const checkSession = async () => {
      logger.debug("[Workspace Auth] Checking session on boot");
      try {
        const session = await apiClient.getSession();
        if (session && session.user) {
          logger.info("[Workspace Auth] Session restored on boot", { email: session.user.email });
          setUser(session.user);
          try {
            if (typeof window !== "undefined" && window.localStorage) {
              window.localStorage.setItem("bravework_user", JSON.stringify(session.user));
            }
          } catch (e) {}
        }
      } catch (error) {
        logger.warn("[Workspace Auth] Failed to check session on boot", { error });
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, [apiClient]);

  const promptAuthWithIntent = (action: PendingAction) => {
    console.log("[Workspace Auth] promptAuthWithIntent triggered with action:", JSON.stringify(action));
    setPendingAction(action);
    router.push("/auth/login");
  };

  const clearPendingAction = () => {
    console.log("[Workspace Auth] Clearing pendingAction");
    setPendingAction(null);
  };

  const signIn = async (credentials: Record<string, string>) => {
    console.log("[Workspace Auth] signIn start for email:", credentials.email);
    setIsLoading(true);
    try {
      const loginRes = await apiClient.login(credentials);
      console.log("[Workspace Auth] login Res:", JSON.stringify(loginRes));
      let resolvedUser = null;
      try {
        const session = await apiClient.getSession();
        console.log("[Workspace Auth] session resolved after login:", JSON.stringify(session));
        if (session && session.user) {
          resolvedUser = session.user;
        }
      } catch (sessErr) {
        console.warn("[Workspace Auth] Could not fetch session after login:", sessErr);
      }

      if (!resolvedUser) {
        console.log("[Workspace Auth] Using fallback user resolution");
        if (loginRes && loginRes.user) {
          resolvedUser = loginRes.user;
        } else {
          const rawName = credentials.email.split("@")[0].replace(/[._]/g, " ");
          const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
          resolvedUser = {
            id: 1,
            email: credentials.email,
            name: formattedName,
            fullName: formattedName,
            roles: ["member"],
          };
        }
      }
      console.log("[Workspace Auth] Successfully resolved user:", JSON.stringify(resolvedUser));
      setUser(resolvedUser);
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.setItem("bravework_user", JSON.stringify(resolvedUser));
          console.log("[Workspace Auth] Saved user to localStorage:", resolvedUser.email);
        }
      } catch (e) {
        console.warn("[Workspace Auth] Failed to save user to localStorage:", e);
      }
    } catch (error) {
      console.error("[Workspace Auth] signIn caught error:", error);
      setUser(null);
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.removeItem("bravework_user");
        }
      } catch (e) {}
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (userData: Record<string, any>) => {
    setIsLoading(true);
    try {
      const response = await apiClient.register(userData);
      return response;
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (email: string, otp: string, password?: string) => {
    setIsLoading(true);
    try {
      await apiClient.verifyOtp({ email, otp });
      if (password) {
        await apiClient.login({ email, password });
        const session = await apiClient.getSession();
        if (session && session.user) {
          setUser(session.user);
          try {
            if (typeof window !== "undefined" && window.localStorage) {
              window.localStorage.setItem("bravework_user", JSON.stringify(session.user));
            }
          } catch (e) {}
        }
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    logger.info("[Workspace Auth] User signed out");
    setIsLoading(true);
    try {
      await apiClient.logout();
    } catch (error) {
      logger.error("[Workspace Auth] Logout request failed", error);
    } finally {
      setUser(null);
      setPendingAction(null);
      sentryBridge.setUser(null);
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.removeItem("bravework_user");
        }
      } catch (e) {
        logger.warn("[Workspace Auth] Failed to clear user from localStorage", { error: e });
      }
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        signIn,
        signUp,
        verifyOtp,
        signOut,
        apiClient,
        pendingAction,
        setPendingAction,
        promptAuthWithIntent,
        clearPendingAction,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
