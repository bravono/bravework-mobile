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
  Smile,
  Users,
  Award,
  Plus,
} from "lucide-react-native";
import { ChildProfile } from "../../utils/kidsData";
import { useKidsProfiles } from "../../hooks/useKidsProfiles";
import ChildProfileModal from "../../components/ChildProfileModal";

export default function ParentsDashboardScreen() {
  const router = useRouter();
  const { user, apiClient, signOut, promptAuthWithIntent } = useAuth();

  const [showGate, setShowGate] = useState<boolean>(false);
  const [gateUnlocked, setGateUnlocked] = useState<boolean>(false);

  // Math Gate Challenge state
  const [num1, setNum1] = useState<number>(0);
  const [num2, setNum2] = useState<number>(0);
  const [parentAnswer, setParentAnswer] = useState<string>("");
  const [gateError, setGateError] = useState<string | null>(null);

  // Child Profiles — loaded from the database
  const { profiles, isLoading: isLoadingProfiles, refresh: refreshProfiles } = useKidsProfiles();
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [profileModalVisible, setProfileModalVisible] = useState<boolean>(false);

  useEffect(() => {
    if (profiles.length === 0) {
      setActiveProfileId(null);
      return;
    }
    if (!activeProfileId || !profiles.some((p) => p.id === activeProfileId)) {
      setActiveProfileId(profiles[0].id);
    }
  }, [profiles, activeProfileId]);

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

  const handleSelectProfile = (profileId: string) => {
    setActiveProfileId(profileId);
  };

  const handleAddProfile = async (newProfile: ChildProfile) => {
    try {
      await apiClient.createKidsProfile({
        name: newProfile.name,
        ageGroup: newProfile.ageGroup,
        avatar: newProfile.avatar,
        preferredLanguage: newProfile.preferredLanguage,
      });
      await refreshProfiles();
    } catch (err: any) {
      console.warn("[ParentsDashboard] Could not save child profile:", err?.message);
    }
  };

  const parentDisplayName =
    user?.name ||
    user?.fullName ||
    (user?.email ? user.email.split("@")[0] : "Parent / Guardian");

  // Total family stars and completed lessons across all kids
  const totalFamilyStars = profiles.reduce((acc, p) => acc + (p.stars || 0), 0);
  const totalCompletedLessons = profiles.reduce((acc, p) => acc + (p.completedLessons?.length || 0), 0);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Welcome Banner */}
      <View style={styles.welcomeBanner}>
        <Text style={styles.bannerTitle}>
          {user ? `Welcome, ${parentDisplayName}!` : "Parents & Family Dashboard"}
        </Text>
        <Text style={styles.bannerSubtitle}>
          {user
            ? "Your parent account is connected. Track progress and manage controls."
            : "Manage multi-child profiles, language preferences, and learning progress."}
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
              Sign in with your Bravework account to link your kids&apos; achievements, unlock parent controls, and manage equipment rentals.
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

      {/* Multi-Child Profiles Progress Breakdown */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Child Profiles ({profiles.length})</Text>
          <TouchableOpacity
            style={styles.manageBtn}
            onPress={() => setProfileModalVisible(true)}
          >
            <Users color={colors.kids.secondary} size={16} />
            <Text style={styles.manageBtnText}>Manage Profiles</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.childCardsList}>
          {profiles.length === 0 ? (
            <View style={styles.emptyChildCard}>
              <Smile color={colors.kids.secondary} size={26} />
              <Text style={styles.emptyChildTitle}>
                {isLoadingProfiles ? "Loading child profiles…" : "No child profiles yet"}
              </Text>
              <Text style={styles.emptyChildText}>
                {isLoadingProfiles
                  ? "Fetching the children linked to your account."
                  : "Add a child to see their stars, lessons and badges here."}
              </Text>
            </View>
          ) : (
            profiles.map((child) => (
            <View key={child.id} style={styles.childCard}>
              <View style={styles.childCardTop}>
                <View style={styles.childAvatarBadge}>
                  <Smile color={colors.kids.secondary} size={22} />
                </View>
                <View style={styles.childInfoCol}>
                  <Text style={styles.childName}>{child.name}</Text>
                  <Text style={styles.childMeta}>
                    Age Group {child.ageGroup} • {child.preferredLanguage.toUpperCase()} Track
                  </Text>
                </View>
              </View>

              <View style={styles.childMetricsRow}>
                <View style={styles.childMetricPill}>
                  <Star color="#f59e0b" fill="#f59e0b" size={12} />
                  <Text style={styles.childMetricText}>{child.stars || 0} Stars</Text>
                </View>
                <View style={styles.childMetricPill}>
                  <Award color={colors.kids.orange} size={12} />
                  <Text style={styles.childMetricText}>
                    {child.unlockedBadges?.length || 0} Badges
                  </Text>
                </View>
                <View style={styles.childMetricPill}>
                  <Trophy color="#16a34a" size={12} />
                  <Text style={styles.childMetricText}>
                    {child.completedLessons?.length || 0} Lessons
                  </Text>
                </View>
              </View>
              </View>
            ))
          )}
        </View>
      </View>

      {/* Family Totals */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Family Achievements</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Star color={colors.kids.accent} size={28} fill={colors.kids.accent} />
            <Text style={styles.statVal}>{totalFamilyStars}</Text>
            <Text style={styles.statLabel}>Total Stars Earned</Text>
          </View>

          <View style={styles.statCard}>
            <Trophy color={colors.kids.orange} size={28} />
            <Text style={styles.statVal}>{totalCompletedLessons}</Text>
            <Text style={styles.statLabel}>Lessons Finished</Text>
          </View>

          <View style={styles.statCard}>
            <Shield color={colors.kids.secondary} size={28} />
            <Text style={styles.statVal}>4</Text>
            <Text style={styles.statLabel}>Languages Active</Text>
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
                <Text style={styles.settingDesc}>Play audio sound triggers in navigation.</Text>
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

      {/* Child Profile Modal */}
      <ChildProfileModal
        visible={profileModalVisible}
        profiles={profiles}
        activeProfileId={activeProfileId || ""}
        onClose={() => setProfileModalVisible(false)}
        onSelectProfile={handleSelectProfile}
        onAddProfile={handleAddProfile}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyChildCard: {
    alignItems: "center",
    gap: 6,
    padding: 22,
    borderRadius: 16,
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  emptyChildTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  emptyChildText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.neutral.gray500,
    textAlign: "center",
  },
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
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  manageBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.neutral.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.kids.pinkLight,
  },
  manageBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.kids.secondary,
  },
  childCardsList: {
    gap: 10,
  },
  childCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  childCardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  childAvatarBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.kids.bg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  childInfoCol: {
    flex: 1,
  },
  childName: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  childMeta: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  childMetricsRow: {
    flexDirection: "row",
    gap: 8,
  },
  childMetricPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.kids.bg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  childMetricText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray800,
  },
  parentAccountBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  parentAvatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.kids.pinkLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  parentAccountInfo: {
    flex: 1,
  },
  parentBadgeRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  activeParentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#dcfce7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  activeParentBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#15803d",
  },
  parentAccountName: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  parentAccountEmail: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  quickSignOutBtn: {
    padding: 8,
  },
  parentLoginPromptCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  parentLoginHeader: {
    flexDirection: "row",
    marginBottom: 8,
  },
  parentLoginBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.kids.pinkLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  parentLoginBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.kids.accent,
  },
  parentLoginTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  parentLoginSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 16,
    marginBottom: 14,
  },
  parentLoginActions: {
    flexDirection: "row",
    gap: 8,
  },
  parentSignInBtn: {
    flex: 1,
    backgroundColor: colors.kids.secondary,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  parentSignInBtnText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  parentSignUpBtn: {
    flex: 1,
    backgroundColor: colors.kids.bg,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.kids.pinkLight,
  },
  parentSignUpBtnText: {
    color: colors.neutral.gray800,
    fontSize: 12,
    fontWeight: "bold",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.neutral.white,
    borderRadius: 18,
    padding: 12,
    alignItems: "center",
    borderWidth: 2,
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
    borderRadius: 18,
    marginBottom: 24,
    marginTop: 10,
  },
  openGateBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 14,
  },
  gateCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    alignItems: "center",
    marginVertical: 12,
  },
  gateTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginTop: 8,
    marginBottom: 4,
  },
  gateSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    textAlign: "center",
    lineHeight: 16,
    marginBottom: 12,
  },
  mathEquation: {
    fontSize: 22,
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
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    fontWeight: "bold",
    width: "50%",
    textAlign: "center",
    marginBottom: 14,
  },
  gateActions: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
  },
  verifyGateBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.kids.primary,
    paddingVertical: 10,
    borderRadius: 12,
  },
  verifyGateBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
  cancelGateBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.neutral.gray200,
    paddingVertical: 10,
    borderRadius: 12,
  },
  cancelGateBtnText: {
    color: colors.neutral.gray700,
    fontWeight: "bold",
    fontSize: 12,
  },
  parentControlsCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 3,
    borderColor: colors.kids.primary,
    marginTop: 10,
    marginBottom: 30,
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
    color: colors.neutral.gray500,
    marginBottom: 14,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  settingDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  actionButtons: {
    gap: 8,
    marginTop: 16,
  },
  lockPanelBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.kids.secondary,
    paddingVertical: 10,
    borderRadius: 12,
  },
  lockPanelBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.kids.bg,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.kids.pinkLight,
  },
  logoutBtnText: {
    color: colors.kids.accent,
    fontWeight: "bold",
    fontSize: 12,
  },
});
