import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  User,
  Plus,
  Check,
  X,
  Star,
  Award,
  ShieldCheck,
  Smile,
  Zap,
} from "lucide-react-native";
import {
  ChildProfile,
  KidLanguage,
  SUPPORTED_LANGUAGES,
  createInitialChildProfile,
} from "../utils/kidsData";

export interface ChildProfileModalProps {
  visible: boolean;
  profiles: ChildProfile[];
  activeProfileId: string;
  onClose: () => void;
  onSelectProfile: (profileId: string) => void;
  onAddProfile: (newProfile: ChildProfile) => void;
}

const AVATAR_OPTIONS = ["Lion", "Rocket", "Elephant", "Star", "Robot", "Explorer"];

export default function ChildProfileModal({
  visible,
  profiles,
  activeProfileId,
  onClose,
  onSelectProfile,
  onAddProfile,
}: ChildProfileModalProps) {
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [nameInput, setNameInput] = useState<string>("");
  const [selectedAge, setSelectedAge] = useState<"4-6" | "7-9" | "10-12">("4-6");
  const [selectedAvatar, setSelectedAvatar] = useState<string>("Lion");
  const [selectedLang, setSelectedLang] = useState<KidLanguage>("en");

  // Math gate verification before adding
  const [gateNum1, setGateNum1] = useState<number>(7);
  const [gateNum2, setGateNum2] = useState<number>(8);
  const [gateAnswer, setGateAnswer] = useState<string>("");
  const [gateVerified, setGateVerified] = useState<boolean>(false);

  const resetForm = () => {
    setIsAdding(false);
    setNameInput("");
    setSelectedAge("4-6");
    setSelectedAvatar("Lion");
    setSelectedLang("en");
    setGateAnswer("");
    setGateVerified(false);
  };

  const handleStartAdd = () => {
    const n1 = Math.floor(Math.random() * 4) + 6;
    const n2 = Math.floor(Math.random() * 4) + 6;
    setGateNum1(n1);
    setGateNum2(n2);
    setGateVerified(false);
    setGateAnswer("");
    setIsAdding(true);
  };

  const handleVerifyGate = () => {
    if (parseInt(gateAnswer, 10) === gateNum1 * gateNum2) {
      setGateVerified(true);
    } else {
      Alert.alert("Parent Verification", "Incorrect answer. Please try again.");
      setGateAnswer("");
    }
  };

  const handleSaveProfile = () => {
    if (!nameInput.trim()) {
      Alert.alert("Name Required", "Please enter the explorer's name.");
      return;
    }

    const newProfile = createInitialChildProfile(
      nameInput.trim(),
      selectedAge,
      selectedAvatar,
      selectedLang
    );
    onAddProfile(newProfile);
    resetForm();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalSubtitle}>Family & Kids Profiles</Text>
              <Text style={styles.modalTitle}>
                {isAdding ? "Add Child Profile" : "Switch Explorer"}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => {
                resetForm();
                onClose();
              }}
            >
              <X color={colors.neutral.gray700} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
            {!isAdding ? (
              <View>
                <Text style={styles.sectionHeading}>Active Child Accounts</Text>
                <View style={styles.profileList}>
                  {profiles.map((prof) => {
                    const isSelected = prof.id === activeProfileId;
                    return (
                      <TouchableOpacity
                        key={prof.id}
                        style={[styles.profileCard, isSelected && styles.profileCardActive]}
                        onPress={() => {
                          onSelectProfile(prof.id);
                          onClose();
                        }}
                        activeOpacity={0.8}
                      >
                        <View style={styles.avatarCircle}>
                          <Smile color={colors.kids.secondary} size={24} />
                        </View>
                        <View style={styles.profileInfo}>
                          <View style={styles.profileNameRow}>
                            <Text style={styles.profileName}>{prof.name}</Text>
                            {isSelected && (
                              <View style={styles.activeTag}>
                                <Text style={styles.activeTagText}>Active</Text>
                              </View>
                            )}
                          </View>
                          <Text style={styles.profileSubtext}>
                            Ages {prof.ageGroup} • {prof.preferredLanguage.toUpperCase()} Track
                          </Text>
                          <View style={styles.profileStatsRow}>
                            <View style={styles.statPill}>
                              <Star color="#f59e0b" fill="#f59e0b" size={12} />
                              <Text style={styles.statPillText}>{prof.stars || 0} Stars</Text>
                            </View>
                            <View style={styles.statPill}>
                              <Award color={colors.kids.orange} size={12} />
                              <Text style={styles.statPillText}>
                                {prof.unlockedBadges?.length || 0} Badges
                              </Text>
                            </View>
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <TouchableOpacity style={styles.addProfileBtn} onPress={handleStartAdd}>
                  <Plus color={colors.neutral.white} size={18} />
                  <Text style={styles.addProfileBtnText}>Add Another Child Profile</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.formContainer}>
                {!gateVerified ? (
                  <View style={styles.gateBox}>
                    <ShieldCheck color={colors.kids.secondary} size={28} />
                    <Text style={styles.gateTitle}>Parents Only</Text>
                    <Text style={styles.gateSubtitle}>
                      Please solve this math question to create a new profile:
                    </Text>
                    <Text style={styles.mathChallenge}>
                      {gateNum1} × {gateNum2} = ?
                    </Text>

                    <TextInput
                      style={styles.input}
                      placeholder="Enter answer"
                      placeholderTextColor={colors.neutral.gray400}
                      keyboardType="number-pad"
                      value={gateAnswer}
                      onChangeText={setGateAnswer}
                    />

                    <TouchableOpacity style={styles.verifyBtn} onPress={handleVerifyGate}>
                      <Text style={styles.verifyBtnText}>Verify & Proceed</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View>
                    <Text style={styles.formLabel}>Child&apos;s Name or Nickname</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. Kemi, Chidi, Aminu"
                      placeholderTextColor={colors.neutral.gray400}
                      value={nameInput}
                      onChangeText={setNameInput}
                    />

                    <Text style={styles.formLabel}>Age Group</Text>
                    <View style={styles.chipRow}>
                      {(["4-6", "7-9", "10-12"] as const).map((ag) => (
                        <TouchableOpacity
                          key={ag}
                          style={[styles.chip, selectedAge === ag && styles.chipActive]}
                          onPress={() => setSelectedAge(ag)}
                        >
                          <Text style={[styles.chipText, selectedAge === ag && styles.chipTextActive]}>
                            {ag} Years
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={styles.formLabel}>Preferred Learning Language</Text>
                    <View style={styles.chipRow}>
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <TouchableOpacity
                          key={l.code}
                          style={[styles.chip, selectedLang === l.code && styles.chipActive]}
                          onPress={() => setSelectedLang(l.code)}
                        >
                          <Text
                            style={[styles.chipText, selectedLang === l.code && styles.chipTextActive]}
                          >
                            {l.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <TouchableOpacity style={styles.saveProfileBtn} onPress={handleSaveProfile}>
                      <Check color={colors.neutral.white} size={18} />
                      <Text style={styles.saveProfileBtnText}>Create Profile</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "85%",
    paddingTop: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray100,
  },
  modalSubtitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.kids.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  bodyScroll: {
    flexGrow: 0,
  },
  bodyContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray700,
    marginBottom: 12,
  },
  profileList: {
    gap: 12,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.kids.bg,
    borderWidth: 2,
    borderColor: "transparent",
  },
  profileCardActive: {
    borderColor: colors.kids.secondary,
    backgroundColor: "#eff6ff",
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.neutral.white,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  profileInfo: {
    flex: 1,
  },
  profileNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  profileName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  activeTag: {
    backgroundColor: colors.kids.secondary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  activeTagText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  profileSubtext: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  profileStatsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.neutral.white,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statPillText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  addProfileBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.kids.secondary,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 20,
  },
  addProfileBtnText: {
    color: colors.neutral.white,
    fontSize: 14,
    fontWeight: "bold",
  },
  formContainer: {
    paddingTop: 10,
  },
  gateBox: {
    backgroundColor: colors.kids.bg,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  gateTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginTop: 8,
  },
  gateSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray600,
    textAlign: "center",
    marginTop: 4,
  },
  mathChallenge: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.kids.secondary,
    marginVertical: 16,
  },
  input: {
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.neutral.gray900,
    width: "100%",
    marginBottom: 14,
  },
  verifyBtn: {
    backgroundColor: colors.kids.secondary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  verifyBtnText: {
    color: colors.neutral.white,
    fontSize: 14,
    fontWeight: "bold",
  },
  formLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.kids.bg,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
  },
  chipActive: {
    backgroundColor: colors.kids.secondary,
    borderColor: colors.kids.secondary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  chipTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  saveProfileBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#16a34a",
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 10,
  },
  saveProfileBtnText: {
    color: colors.neutral.white,
    fontSize: 14,
    fontWeight: "bold",
  },
});
