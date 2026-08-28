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

export default function KidsLoginScreen() {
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
    console.log("[Kids Login] handleLogin triggered for parent email:", email);
    if (!email || !password) {
      console.warn("[Kids Login] Missing email or password");
      setError("Please fill in both email and password!");
      return;
    }
    
    setError(null);
    setLoading(true);

    try {
      console.log("[Kids Login] Calling signIn with credentials");
      await signIn({
        email,
        password,
        ...(showMfa ? { mfaCode } : {}),
      });
      console.log("[Kids Login] signIn succeeded. pendingAction:", JSON.stringify(pendingAction));

      if (pendingAction?.targetTab) {
        const routePath = pendingAction.targetTab === "index" ? "/(tabs)" : `/(tabs)/${pendingAction.targetTab}`;
        console.log("[Kids Login] Redirecting to routePath:", routePath);
        router.replace(routePath as any);
      } else {
        console.log("[Kids Login] Redirecting to default tab: /(tabs)");
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      console.error("[Kids Login] handleLogin caught error:", err);
      if (err.message && err.message.includes("MFA_REQUIRED")) {
        setShowMfa(true);
        setError("Parents: Two-Factor Code is needed. Check your authenticator!");
      } else {
        setError(err.message || "Oops! Check your details and try again.");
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
          <Text style={styles.logoText}>Bravework Kids</Text>
          <Text style={styles.title}>Parent Login Zone</Text>
          <Text style={styles.subtitle}>
            {pendingAction
              ? "Parents: Sign in to complete: " + pendingAction.title + ". Your selections have been saved!"
              : "Parents: Sign in with your Bravework account to unlock lessons and tools!"}
          </Text>

          {pendingAction && (
            <View style={styles.intentBanner}>
              <Text style={styles.intentBannerTitle}>Pending Action Saved</Text>
              <Text style={styles.intentBannerText}>{pendingAction.title}</Text>
            </View>
          )}

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>Parent Attention: {error}</Text>
            </View>
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Parent's Email</Text>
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
              <Text style={styles.mfaLabel}>Verification Code (2FA OTP)</Text>
              <TextInput
                style={[styles.input, styles.mfaInput]}
                placeholder="6-Digit Code"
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
              <Text style={styles.buttonText}>{showMfa ? "VERIFY & OPEN" : "UNLOCK LEARNING"}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>New to Bravework Kids?</Text>
            <TouchableOpacity
              onPress={() => router.push("/auth/signup")}
              disabled={loading}
            >
              <Text style={styles.footerLink}>Create Parent Account</Text>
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
    backgroundColor: colors.kids.bg,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: colors.neutral.white,
    borderRadius: 32,
    padding: 24,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
    shadowColor: colors.kids.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  emoji: {
    fontSize: 48,
    textAlign: "center",
    marginBottom: 8,
  },
  logoText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.kids.accent,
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
    backgroundColor: colors.kids.pinkLight,
    borderWidth: 2,
    borderColor: colors.kids.accent,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  intentBannerTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.kids.accent,
    textTransform: "uppercase",
  },
  intentBannerText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginTop: 2,
  },
  errorBox: {
    backgroundColor: colors.kids.pinkLight,
    borderWidth: 2,
    borderColor: colors.kids.accent,
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
  },
  errorText: {
    color: colors.kids.accent,
    fontSize: 13,
    fontWeight: "900",
    lineHeight: 18,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 8,
  },
  input: {
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.neutral.gray900,
    backgroundColor: colors.neutral.white,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    borderRadius: 20,
    backgroundColor: colors.neutral.white,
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
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.kids.accent,
  },
  mfaLabel: {
    fontSize: 13,
    fontWeight: "900",
    color: colors.kids.accent,
    marginBottom: 8,
  },
  mfaInput: {
    borderColor: colors.kids.accent,
    backgroundColor: colors.neutral.white,
  },
  button: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: "center",
    marginTop: 12,
    borderBottomWidth: 5,
    borderBottomColor: "#15803d",
  },
  buttonText: {
    color: colors.neutral.white,
    fontWeight: "900",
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
    fontWeight: "600",
  },
  footerLink: {
    fontSize: 13,
    color: colors.kids.accent,
    fontWeight: "900",
    textDecorationLine: "underline",
  },
});
