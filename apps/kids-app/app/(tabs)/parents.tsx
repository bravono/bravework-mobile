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
import { Trophy, Star, Shield, Lock, Unlock, LogOut } from "lucide-react-native";

export default function ParentsDashboardScreen() {
  const { user, signOut } = useAuth();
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

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Kid Statistics Dashboard (Always visible) */}
      <View style={styles.welcomeBanner}>
        <Text style={styles.bannerTitle}>My Progress Dashboard</Text>
        <Text style={styles.bannerSubtitle}>Track your badges, stars, and adventure status.</Text>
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
});
