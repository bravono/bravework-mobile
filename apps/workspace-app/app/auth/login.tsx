import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { useAuth } from "../../context/auth";
import { colors } from "@bravework/theme";
import { useRouter } from "expo-router";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, pendingAction } = useAuth();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [mfaCode, setMfaCode] = useState<string>("");
  const [showMfa, setShowMfa] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleLogin = async () => {
    console.log("[Workspace Login] handleLogin triggered for email:", email);
    if (!email || !password) {
      console.warn("[Workspace Login] Missing email or password");
      setError("Please enter your email and password.");
      return;
    }
    
    setError(null);
    setLoading(true);

    try {
      console.log("[Workspace Login] Calling signIn with credentials");
      await signIn({
        email,
        password,
        ...(showMfa ? { mfaCode } : {}),
      });
      console.log("[Workspace Login] signIn succeeded. pendingAction:", JSON.stringify(pendingAction));

      if (pendingAction?.targetTab) {
        const routePath = pendingAction.targetTab === "index" ? "/(tabs)" : `/(tabs)/${pendingAction.targetTab}`;
        console.log("[Workspace Login] Redirecting to routePath:", routePath);
        router.replace(routePath as any);
      } else {
        console.log("[Workspace Login] Redirecting to default tab: /(tabs)");
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      console.error("[Workspace Login] handleLogin caught error:", err);
      if (err.message && err.message.includes("MFA_REQUIRED")) {
        setShowMfa(true);
        setError("Two-Factor Authentication is enabled. Please enter your MFA code below.");
      } else {
        setError(err.message || "An error occurred during authentication.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.logoText}>Bravework Studio</Text>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            {pendingAction
              ? `Sign in to complete: ${pendingAction.title}. Your selections have been saved!`
              : "Sign in to manage your active orders, workspace rentals, and courses."}
          </Text>

          {pendingAction && (
            <View style={styles.intentBanner}>
              <Text style={styles.intentBannerTitle}>Pending Action Saved</Text>
              <Text style={styles.intentBannerText}>"{pendingAction.title}"</Text>
            </View>
          )}

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. youremail@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="••••••••"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} disabled={loading}>
                {showPassword ? (
                  <EyeOff size={20} color={colors.neutral.gray500} />
                ) : (
                  <Eye size={20} color={colors.neutral.gray500} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {showMfa && (
            <View style={[styles.inputContainer, styles.mfaWrapper]}>
              <Text style={styles.mfaLabel}>Verification Code (MFA OTP)</Text>
              <TextInput
                style={[styles.input, styles.mfaInput]}
                placeholder="6-Digit MFA Code"
                keyboardType="number-pad"
                maxLength={6}
                value={mfaCode}
                onChangeText={setMfaCode}
                editable={!loading}
              />
            </View>
          )}

          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.neutral.white} />
            ) : (
              <Text style={styles.buttonText}>{showMfa ? "Verify & Sign In" : "Sign In"}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <TouchableOpacity
              onPress={() => router.push("/auth/signup")}
              disabled={loading}
            >
              <Text style={styles.footerLink}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  logoText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
    marginBottom: 8,
    textAlign: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.secondary.DEFAULT,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: colors.neutral.gray500,
    lineHeight: 20,
    marginBottom: 24,
    textAlign: "center",
  },
  intentBanner: {
    backgroundColor: "#ecfdf5",
    borderWidth: 1,
    borderColor: "#a7f3d0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  intentBannerTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
  },
  intentBannerText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginTop: 2,
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  errorText: {
    color: colors.status.danger,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.secondary.dark,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.neutral.gray900,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingRight: 16,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.neutral.gray900,
  },
  mfaWrapper: {
    backgroundColor: colors.kids.pinkLight,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.kids.accent,
  },
  mfaLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.kids.accent,
    marginBottom: 8,
  },
  mfaInput: {
    borderColor: colors.kids.accent,
    backgroundColor: colors.neutral.white,
  },
  button: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 16,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    gap: 6,
  },
  footerText: {
    fontSize: 13,
    color: colors.neutral.gray500,
    fontWeight: "500",
  },
  footerLink: {
    fontSize: 13,
    color: colors.primary.DEFAULT,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
