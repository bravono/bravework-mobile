import React, { createContext, useContext, useState, useEffect } from "react";
import Constants from "expo-constants";
import { ApiClient } from "@bravework/api-client";
import { useRouter } from "expo-router";

const getBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) {
    return "http://localhost:3000";
  }
  const ip = hostUri.split(":")[0];
  return `http://${ip}:3000`;
};

export interface PendingAction {
  type: string;
  title: string;
  payload: Record<string, any>;
  targetTab?: string;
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
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const router = useRouter();

  const apiClient = React.useMemo(() => {
    return new ApiClient({
      baseUrl: getBaseUrl(),
    });
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await apiClient.getSession();
        if (session && session.user) {
          setUser(session.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Failed to check kids authentication session:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, [apiClient]);

  const promptAuthWithIntent = (action: PendingAction) => {
    setPendingAction(action);
    router.push("/auth/login");
  };

  const clearPendingAction = () => {
    setPendingAction(null);
  };

  const signIn = async (credentials: Record<string, string>) => {
    setIsLoading(true);
    try {
      await apiClient.login(credentials);
      const session = await apiClient.getSession();
      if (session && session.user) {
        setUser(session.user);
      } else {
        throw new Error("Login completed but session could not be retrieved.");
      }
    } catch (error) {
      setUser(null);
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
        }
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      await apiClient.logout();
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      setUser(null);
      setPendingAction(null);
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
