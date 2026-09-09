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

export default function KidsSignUpScreen() {
  const router = useRouter();
  const { signUp, verifyOtp } = useAuth();

  // Registration step: "FORM" or "OTP"
  const [step, setStep] = useState<"FORM" | "OTP">("FORM");

  // Form fields
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [referralCode, setReferralCode] = useState<string>("");
  const [hearAboutUs, setHearAboutUs] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [otp, setOtp] = useState<string>("");

  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all the required fields!");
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
      setError("Passwords do not match. Please re-check!");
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
        referralCode: referralCode.trim() || undefined,
        hearAboutUs: hearAboutUs.trim() || undefined,
        role: "parent",
        isMobile: true,
      });

      setInfoMessage(
        response?.message || "Account created! A 6-digit OTP has been sent to your email."
      );
      setStep("OTP");
    } catch (err: any) {
      setError(err.message || "Could not complete registration. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim() || otp.trim().length < 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await verifyOtp(email.trim().toLowerCase(), otp.trim(), password);
      // ProtectedLayout in _layout.tsx will automatically redirect upon session establishment
    } catch (err: any) {
      setError(err.message || "Invalid OTP code. Please check and try again.");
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
          <Text style={styles.title}>
            {step === "FORM" ? "Parent Registration" : "Enter Verification Code"}
          </Text>
          <Text style={styles.subtitle}>
            {step === "FORM"
              ? "Create your parent account to unlock child safe adventures, track lessons, and manage time limits!"
              : `We sent a 6-digit OTP code to ${email}. Enter it below for instant access:`}
          </Text>

          {infoMessage && step === "OTP" && (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>{infoMessage}</Text>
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
                <Text style={styles.label}>Create Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Min 7 chars (e.g. Pass@123)"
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
                  Must include uppercase, lowercase, digit, & symbol (!@#$%^&*?~)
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
                    placeholder="e.g. KIDS10"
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
                    placeholder="e.g. School, Friend"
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
                  <Text style={styles.buttonText}>CONTINUE TO VERIFY</Text>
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
                  <Text style={styles.buttonText}>VERIFY & ENTER APP</Text>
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
    backgroundColor: colors.kids.bg,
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
    fontSize: 40,
    textAlign: "center",
    marginBottom: 6,
  },
  logoText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.kids.accent,
    textTransform: "uppercase",
    marginBottom: 4,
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
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  infoText: {
    color: "#1e40af",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },
  errorBox: {
    backgroundColor: colors.kids.pinkLight,
    borderWidth: 2,
    borderColor: colors.kids.accent,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: colors.kids.accent,
    fontSize: 12,
    fontWeight: "900",
    lineHeight: 17,
  },
  inputContainer: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 5,
  },
  input: {
    borderWidth: 2.5,
    borderColor: colors.kids.pinkLight,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.neutral.gray900,
    backgroundColor: colors.neutral.white,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: colors.kids.pinkLight,
    borderRadius: 18,
    backgroundColor: colors.neutral.white,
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
    fontWeight: "500",
  },
  otpWrapper: {
    backgroundColor: colors.kids.pinkLight,
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.kids.accent,
    alignItems: "center",
  },
  otpLabel: {
    fontSize: 13,
    fontWeight: "900",
    color: colors.kids.accent,
    marginBottom: 8,
  },
  otpInput: {
    borderColor: colors.kids.accent,
    backgroundColor: colors.neutral.white,
    fontSize: 24,
    fontWeight: "bold",
    letterSpacing: 8,
    textAlign: "center",
    width: "70%",
  },
  button: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 15,
    borderRadius: 22,
    alignItems: "center",
    marginTop: 12,
    borderBottomWidth: 5,
    borderBottomColor: "#15803d",
  },
  buttonText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 15,
  },
  backStepButton: {
    alignItems: "center",
    marginTop: 12,
    paddingVertical: 6,
  },
  backStepText: {
    fontSize: 12,
    fontWeight: "700",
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
    fontWeight: "600",
  },
  footerLink: {
    fontSize: 13,
    color: colors.kids.accent,
    fontWeight: "900",
    textDecorationLine: "underline",
  },
});
