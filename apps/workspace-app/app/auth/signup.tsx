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

// Password complexity regex conforming to web backend:
// Min 7 chars, at least 1 uppercase, 1 lowercase, 1 digit, 1 special character (!@#$%^&*?~)
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*?~]).{7,}$/;

export default function WorkspaceSignUpScreen() {
  const router = useRouter();
  const { signUp, verifyOtp } = useAuth();

  // Registration step: "FORM" or "OTP"
  const [step, setStep] = useState<"FORM" | "OTP">("FORM");

  // Form inputs
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>("");
  const [referralCode, setReferralCode] = useState<string>("");
  const [hearAboutUs, setHearAboutUs] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [otp, setOtp] = useState<string>("");

  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      setError(
        "Password must be at least 7 characters and contain at least one uppercase letter, one lowercase letter, one digit, and one special character (!@#$%^&*?~)."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please verify and try again.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await signUp({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim() || undefined,
        companyName: companyName.trim() || undefined,
        referralCode: referralCode.trim() || undefined,
        hearAboutUs: hearAboutUs.trim() || undefined,
        role: "client",
        isMobile: true,
      });

      setInfoMessage(
        response?.message || "Account created! A 6-digit OTP code has been sent to your email."
      );
      setStep("OTP");
    } catch (err: any) {
      setError(err.message || "An error occurred during registration.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim() || otp.trim().length < 6) {
      setError("Please enter the 6-digit OTP verification code.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await verifyOtp(email.trim().toLowerCase(), otp.trim(), password);
      // ProtectedLayout in _layout.tsx redirects when session is established
    } catch (err: any) {
      setError(err.message || "Invalid or expired OTP code. Please try again.");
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
          <Text style={styles.title}>
            {step === "FORM" ? "Create Account" : "Verify Your Account"}
          </Text>
          <Text style={styles.subtitle}>
            {step === "FORM"
              ? "Join Bravework Studio to manage creative orders, Academy courses, lounge Starlink Wi-Fi, and equipment rentals."
              : `Enter the 6-digit OTP code sent to ${email} to activate your account:`}
          </Text>

          {infoMessage && step === "OTP" && (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>✉️ {infoMessage}</Text>
            </View>
          )}

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {step === "FORM" ? (
            <>
              <View style={styles.row}>
                <View style={[styles.inputContainer, styles.halfInput]}>
                  <Text style={styles.label}>First Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="First Name"
                    autoCapitalize="words"
                    value={firstName}
                    onChangeText={setFirstName}
                    editable={!loading}
                  />
                </View>
                <View style={[styles.inputContainer, styles.halfInput]}>
                  <Text style={styles.label}>Last Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Last Name"
                    autoCapitalize="words"
                    value={lastName}
                    onChangeText={setLastName}
                    editable={!loading}
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. e.g. youremail@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  editable={!loading}
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.inputContainer, styles.halfInput]}>
                  <Text style={styles.label}>Phone (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="+234 800 000 0000"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    editable={!loading}
                  />
                </View>
                <View style={[styles.inputContainer, styles.halfInput]}>
                  <Text style={styles.label}>Company (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Company name"
                    value={companyName}
                    onChangeText={setCompanyName}
                    editable={!loading}
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Min 7 chars (e.g. Studio#2026)"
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
                <Text style={styles.helperText}>
                  Must contain uppercase, lowercase, digit, & special character (!@#$%^&*?~)
                </Text>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Confirm Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="••••••••"
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    editable={!loading}
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} disabled={loading}>
                    {showConfirmPassword ? (
                      <EyeOff size={20} color={colors.neutral.gray500} />
                    ) : (
                      <Eye size={20} color={colors.neutral.gray500} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.row}>
                <View style={[styles.inputContainer, styles.halfInput]}>
                  <Text style={styles.label}>Referral Code (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. BRAVE10"
                    autoCapitalize="characters"
                    value={referralCode}
                    onChangeText={setReferralCode}
                    editable={!loading}
                  />
                </View>
                <View style={[styles.inputContainer, styles.halfInput]}>
                  <Text style={styles.label}>Hear About Us (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Instagram, Friend"
                    value={hearAboutUs}
                    onChangeText={setHearAboutUs}
                    editable={!loading}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.neutral.white} />
                ) : (
                  <Text style={styles.buttonText}>Continue to Verification</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={[styles.inputContainer, styles.otpWrapper]}>
                <Text style={styles.otpLabel}>6-Digit OTP Code</Text>
                <TextInput
                  style={[styles.input, styles.otpInput]}
                  placeholder="000000"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                  editable={!loading}
                  autoFocus
                />
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={handleVerifyOtp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.neutral.white} />
                ) : (
                  <Text style={styles.buttonText}>Verify & Sign In</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.backStepButton}
                onPress={() => {
                  setError(null);
                  setStep("FORM");
                }}
                disabled={loading}
              >
                <Text style={styles.backStepText}>← Edit Registration Details</Text>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity
              onPress={() => router.replace("/auth/login")}
              disabled={loading}
            >
              <Text style={styles.footerLink}>Sign In</Text>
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
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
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
    fontSize: 13,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
    marginBottom: 6,
    textAlign: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.secondary.DEFAULT,
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 18,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  infoBox: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  infoText: {
    color: "#1d4ed8",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: colors.status.danger,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  inputContainer: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.secondary.dark,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 10,
    paddingRight: 14,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  helperText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 4,
  },
  otpWrapper: {
    backgroundColor: colors.neutral.gray100,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    alignItems: "center",
  },
  otpLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.secondary.dark,
    marginBottom: 8,
  },
  otpInput: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.neutral.white,
    fontSize: 24,
    fontWeight: "bold",
    letterSpacing: 8,
    textAlign: "center",
    width: "70%",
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
    fontSize: 15,
  },
  backStepButton: {
    alignItems: "center",
    marginTop: 12,
    paddingVertical: 6,
  },
  backStepText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.secondary.light,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18,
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
