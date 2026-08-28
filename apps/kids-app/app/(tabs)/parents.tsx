import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
} from "react-native";
import { useAuth } from "../../context/auth";
import { colors } from "@bravework/theme";
import { useRouter } from "expo-router";
import {
  Trophy,
  Star,
  Shield,
  Lock,
  Unlock,
  LogOut,
  User,
  ShieldCheck,
} from "lucide-react-native";

export default function ParentsDashboardScreen() {
  const router = useRouter();
  const { user, signOut, promptAuthWithIntent } = useAuth();

  useEffect(() => {
    console.log("[Kids Parents Dashboard] Active parent user state changed:", JSON.stringify(user));
  }, [user]);

  const [showGate, setShowGate] = useState<boolean>(false);
  const [gateUnlocked, setGateUnlocked] = useState<boolean>(false);
  
  // Math Gate Challenge state
  const [num1, setNum1] = useState<number>(0);
  const [num2, setNum2] = useState<number>(0);
  const [parentAnswer, setParentAnswer] = useState<string>("");
  const [gateError, setGateError] = useState<string | null>(null);

  // Parent settings toggles
  const [screenTimeLimit, setScreenTimeLimit] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Generate a random multiplication challenge
  const generateChallenge = () => {
    const n1 = Math.floor(Math.random() * 4) + 6; // 6 to 9
    const n2 = Math.floor(Math.random() * 4) + 6; // 6 to 9
    setNum1(n1);
    setNum2(n2);
    setParentAnswer("");
    setGateError(null);
  };

  useEffect(() => {
    generateChallenge();
  }, []);

  // Lock the gate when they leave/reset
  useEffect(() => {
    return () => {
      setGateUnlocked(false);
      setShowGate(false);
    };
  }, []);

  const handleVerifyGate = () => {
    const expected = num1 * num2;
    const answered = parseInt(parentAnswer, 10);
    
    if (answered === expected) {
      setGateUnlocked(true);
      setGateError(null);
    } else {
      setGateError("Incorrect answer. Try again.");
      generateChallenge();
    }
  };

  const parentDisplayName =
    user?.name ||
    user?.fullName ||
    (user?.email ? user.email.split("@")[0] : "Parent / Guardian");

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Welcome Banner */}
      <View style={styles.welcomeBanner}>
        <Text style={styles.bannerTitle}>
          {user ? `Welcome, ${parentDisplayName}!` : "Parents & Kids Dashboard"}
        </Text>
        <Text style={styles.bannerSubtitle}>
          {user
            ? "Your parent account is connected. Track progress and manage controls."
            : "Track your badges, stars, and adventure status."}
        </Text>
      </View>

      {/* Parent Account Status / Login Portal */}
      <View style={styles.section}>
        {user ? (
          <View style={styles.parentAccountBanner}>
            <View style={styles.parentAvatarCircle}>
              <User color={colors.kids.accent} size={22} />
            </View>
            <View style={styles.parentAccountInfo}>
              <View style={styles.parentBadgeRow}>
                <View style={styles.activeParentBadge}>
                  <ShieldCheck color="#15803d" size={12} />
                  <Text style={styles.activeParentBadgeText}>Active Parent Account</Text>
                </View>
              </View>
              <Text style={styles.parentAccountName} numberOfLines={1}>
                {parentDisplayName}
              </Text>
              <Text style={styles.parentAccountEmail} numberOfLines={1}>
                {user.email}
              </Text>
            </View>
            <TouchableOpacity style={styles.quickSignOutBtn} onPress={signOut}>
              <LogOut color={colors.kids.accent} size={16} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.parentLoginPromptCard}>
            <View style={styles.parentLoginHeader}>
              <View style={styles.parentLoginBadge}>
                <Lock color={colors.kids.accent} size={14} />
                <Text style={styles.parentLoginBadgeText}>Parent & Guardian Access</Text>
              </View>
            </View>
            <Text style={styles.parentLoginTitle}>Sign In To Parent Dashboard</Text>
            <Text style={styles.parentLoginSubtitle}>
              Sign in with your Bravework account to link your kids' achievements, unlock parent controls, and manage equipment rentals.
            </Text>
            <View style={styles.parentLoginActions}>
              <TouchableOpacity
                style={styles.parentSignInBtn}
                onPress={() =>
                  promptAuthWithIntent({
                    type: "parent_dashboard",
                    title: "Parent Dashboard",
                    payload: {},
                    targetTab: "parents",
                  })
                }
              >
                <Text style={styles.parentSignInBtnText}>Sign In As Parent</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.parentSignUpBtn}
                onPress={() => router.push("/auth/signup")}
              >
                <Text style={styles.parentSignUpBtnText}>Create Free Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Achievements</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Star color={colors.kids.accent} size={28} fill={colors.kids.accent} />
            <Text style={styles.statVal}>12</Text>
            <Text style={styles.statLabel}>Stars Earned</Text>
          </View>

          <View style={styles.statCard}>
            <Trophy color={colors.kids.orange} size={28} />
            <Text style={styles.statVal}>4</Text>
            <Text style={styles.statLabel}>Badges Unlocked</Text>
          </View>

          <View style={styles.statCard}>
            <Shield color={colors.kids.secondary} size={28} />
            <Text style={styles.statVal}>5 Days</Text>
            <Text style={styles.statLabel}>Learning Streak</Text>
          </View>
        </View>
      </View>

      {/* Parents Controls Gateway */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Parental Command Panel</Text>

        {!showGate && !gateUnlocked && (
          <TouchableOpacity
            style={styles.openGateBtn}
            onPress={() => {
              generateChallenge();
              setShowGate(true);
            }}
          >
            <Lock color={colors.neutral.white} size={16} />
            <Text style={styles.openGateBtnText}>Open Parent Settings</Text>
          </TouchableOpacity>
        )}

        {/* Parent Gate Challenge */}
        {showGate && !gateUnlocked && (
          <View style={styles.gateCard}>
            <Lock color={colors.kids.accent} size={32} />
            <Text style={styles.gateTitle}>Parents Only Gate</Text>
            <Text style={styles.gateSubtitle}>
              Please solve this equation to verify you are a parent and open controls:
            </Text>

            <Text style={styles.mathEquation}>
              {num1} x {num2} = ?
            </Text>

            {gateError && <Text style={styles.gateErrorText}>{gateError}</Text>}

            <TextInput
              style={styles.gateInput}
              keyboardType="number-pad"
              placeholder="Your Answer"
              maxLength={3}
              value={parentAnswer}
              onChangeText={setParentAnswer}
            />

            <View style={styles.gateActions}>
              <TouchableOpacity style={styles.verifyGateBtn} onPress={handleVerifyGate}>
                <Unlock color={colors.neutral.white} size={14} />
                <Text style={styles.verifyGateBtnText}>Verify & Open</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelGateBtn}
                onPress={() => setShowGate(false)}
              >
                <Text style={styles.cancelGateBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Unlocked Parent Control settings */}
        {gateUnlocked && (
          <View style={styles.parentControlsCard}>
            <View style={styles.parentControlsHeader}>
              <Unlock color={colors.kids.primary} size={24} />
              <Text style={styles.parentControlsTitle}>Parental Settings</Text>
            </View>
            <Text style={styles.parentControlsUser}>
              Parent Account: {user?.email || "Guest Parent Mode"}
            </Text>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Limit Screen Time</Text>
                <Text style={styles.settingDesc}>Limit lesson video playback to 30 minutes daily.</Text>
              </View>
              <Switch
                value={screenTimeLimit}
                onValueChange={setScreenTimeLimit}
                trackColor={{ false: colors.neutral.gray200, true: colors.kids.accent }}
                thumbColor={colors.neutral.white}
              />
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Sound Effects</Text>
                <Text style={styles.settingDesc}>Play music and sound triggers in navigation.</Text>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{ false: colors.neutral.gray200, true: colors.kids.accent }}
                thumbColor={colors.neutral.white}
              />
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.lockPanelBtn}
                onPress={() => {
                  setGateUnlocked(false);
                  setShowGate(false);
                }}
              >
                <Lock color={colors.neutral.white} size={14} />
                <Text style={styles.lockPanelBtnText}>Lock Panel</Text>
              </TouchableOpacity>

              {user && (
                <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
                  <LogOut color={colors.kids.accent} size={14} />
                  <Text style={styles.logoutBtnText}>Sign Out of Ecosystem</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  welcomeBanner: {
    padding: 24,
    backgroundColor: colors.kids.secondary,
    borderBottomWidth: 4,
    borderBottomColor: colors.kids.pinkLight,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.neutral.white,
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: colors.neutral.white,
    opacity: 0.9,
    fontWeight: "600",
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 14,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 14,
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
  },
  statVal: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginTop: 6,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    textAlign: "center",
  },
  openGateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.kids.accent,
    paddingVertical: 14,
    borderRadius: 20,
    borderBottomWidth: 4,
    borderBottomColor: "#9d174d",
    marginBottom: 24,
  },
  openGateBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 14,
  },
  gateCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
    alignItems: "center",
    marginBottom: 24,
  },
  gateTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginTop: 8,
    marginBottom: 6,
  },
  gateSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    textAlign: "center",
    lineHeight: 16,
    marginBottom: 16,
  },
  mathEquation: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.kids.accent,
    marginBottom: 12,
  },
  gateErrorText: {
    color: colors.status.danger,
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
  },
  gateInput: {
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 18,
    fontWeight: "bold",
    width: "50%",
    textAlign: "center",
    marginBottom: 16,
  },
  gateActions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  verifyGateBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.kids.primary,
    paddingVertical: 12,
    borderRadius: 16,
    borderBottomWidth: 3,
    borderBottomColor: "#15803d",
  },
  verifyGateBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
  cancelGateBtn: {
    flex: 1,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  cancelGateBtnText: {
    color: colors.neutral.gray700,
    fontWeight: "bold",
    fontSize: 12,
  },
  parentControlsCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
    marginBottom: 24,
  },
  parentControlsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  parentControlsTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.kids.primary,
  },
  parentControlsUser: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  lockPanelBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 12,
    borderRadius: 16,
  },
  lockPanelBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
  logoutBtn: {
    flex: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.kids.accent,
    borderRadius: 16,
    paddingVertical: 12,
  },
  logoutBtnText: {
    color: colors.kids.accent,
    fontWeight: "900",
    fontSize: 12,
  },
  parentAccountBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 16,
    borderWidth: 3,
    borderColor: "#bbf7d0",
    marginBottom: 8,
  },
  parentAvatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.kids.pinkLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 2,
    borderColor: colors.kids.accent,
  },
  parentAccountInfo: {
    flex: 1,
  },
  parentBadgeRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  activeParentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#dcfce7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  activeParentBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#15803d",
  },
  parentAccountName: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  parentAccountEmail: {
    fontSize: 12,
    color: colors.neutral.gray500,
    fontWeight: "500",
  },
  quickSignOutBtn: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.kids.pinkLight,
  },
  parentLoginPromptCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
    marginBottom: 8,
  },
  parentLoginHeader: {
    flexDirection: "row",
    marginBottom: 10,
  },
  parentLoginBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.kids.pinkLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  parentLoginBadgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: colors.kids.accent,
    textTransform: "uppercase",
  },
  parentLoginTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.secondary.DEFAULT,
    marginBottom: 6,
  },
  parentLoginSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 16,
  },
  parentLoginActions: {
    flexDirection: "row",
    gap: 10,
  },
  parentSignInBtn: {
    flex: 1,
    backgroundColor: colors.kids.accent,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 3,
    borderBottomColor: "#9d174d",
  },
  parentSignInBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 13,
  },
  parentSignUpBtn: {
    flex: 1,
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  parentSignUpBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
});
