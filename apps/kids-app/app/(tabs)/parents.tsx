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

export default function ParentsScreen() {
  const { user, signOut } = useAuth();
  const [gateUnlocked, setGateUnlocked] = useState<boolean>(false);
  
  // Math Gate Challenge state
  const [num1, setNum1] = useState<number>(0);
  const [num2, setNum2] = useState<number>(0);
  const [parentAnswer, setParentAnswer] = useState<string>("");
  const [gateError, setGateError] = useState<string | null>(null);

  // Mock settings toggles
  const [screenTimeLimit, setScreenTimeLimit] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Generate a random multiplication challenge (e.g. 7 x 8)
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
    };
  }, []);

  const handleVerifyGate = () => {
    const expected = num1 * num2;
    const answered = parseInt(parentAnswer, 10);
    
    if (answered === expected) {
      setGateUnlocked(true);
      setGateError(null);
    } else {
      setGateError("That's not quite right. Try again!");
      generateChallenge();
    }
  };

  // If parent hasn't unlocked the gate, show the lock screen
  if (!gateUnlocked) {
    return (
      <View style={styles.gateContainer}>
        <View style={styles.gateCard}>
          <Text style={styles.gateEmoji}>🔒 🧠</Text>
          <Text style={styles.gateTitle}>Parents Only Gate</Text>
          <Text style={styles.gateSubtitle}>
            Please solve this equation to verify you are a parent and open controls:
          </Text>

          <Text style={styles.mathEquation}>
            {num1} × {num2} = ?
          </Text>

          {gateError && (
            <Text style={styles.gateErrorText}>{gateError}</Text>
          )}

          <TextInput
            style={styles.gateInput}
            keyboardType="number-pad"
            placeholder="Your Answer"
            maxLength={3}
            value={parentAnswer}
            onChangeText={setParentAnswer}
          />

          <TouchableOpacity style={styles.gateButton} onPress={handleVerifyGate}>
            <Text style={styles.gateButtonText}>🔓 VERIFY & ENTER</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // If gate is unlocked, show parents control dashboard
  return (
    <ScrollView style={styles.container}>
      <View style={styles.welcomeBanner}>
        <Text style={styles.bannerTitle}>Parent Command Center</Text>
        <Text style={styles.bannerSubtitle}>
          Logged in as: {user?.name || user?.email || "Bravework Parent"}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Parental Settings</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Limit Screen Time</Text>
            <Text style={styles.settingDesc}>Limit video playback to 30 minutes daily.</Text>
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
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        <TouchableOpacity 
          style={styles.lockButton}
          onPress={() => {
            setGateUnlocked(false);
            generateChallenge();
          }}
        >
          <Text style={styles.lockButtonText}>🔒 LOCK SETTINGS</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
          <Text style={styles.logoutButtonText}>🚪 SIGN OUT OF ECOSYSTEM</Text>
        </TouchableOpacity>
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
    fontSize: 22,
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
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  settingDesc: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  gateContainer: {
    flex: 1,
    backgroundColor: colors.kids.bg,
    justifyContent: "center",
    padding: 24,
  },
  gateCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 32,
    padding: 24,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
    alignItems: "center",
  },
  gateEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  gateTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 8,
  },
  gateSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray500,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 20,
  },
  mathEquation: {
    fontSize: 32,
    fontWeight: "900",
    color: colors.kids.accent,
    marginBottom: 12,
  },
  gateErrorText: {
    color: colors.status.danger,
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 12,
  },
  gateInput: {
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 20,
    fontWeight: "bold",
    width: "60%",
    textAlign: "center",
    marginBottom: 20,
  },
  gateButton: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
    borderBottomWidth: 4,
    borderBottomColor: "#15803d",
  },
  gateButtonText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 14,
  },
  lockButton: {
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 12,
  },
  lockButtonText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 14,
  },
  logoutButton: {
    backgroundColor: colors.neutral.white,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.kids.accent,
  },
  logoutButtonText: {
    color: colors.kids.accent,
    fontWeight: "900",
    fontSize: 14,
  },
});
