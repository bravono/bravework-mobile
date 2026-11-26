import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { colors } from "@bravework/theme";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/auth";
import {
  Play,
  BookOpen,
  Laptop,
  Users,
  Award,
  User,
  Star,
  Sparkles,
  Smile,
  ChevronRight,
  ShieldCheck,
} from "lucide-react-native";
import {
  ChildProfile,
  KidLanguage,
  SUPPORTED_LANGUAGES,
  DEFAULT_EPISODES,
  resolveEpisodeMetadata,
  evaluateUnlockedBadges,
} from "../../utils/kidsData";
import { useKidsProfiles } from "../../hooks/useKidsProfiles";
import LessonQuizModal from "../../components/LessonQuizModal";
import ChildProfileModal from "../../components/ChildProfileModal";

export default function KidsHomeScreen() {
  const router = useRouter();
  const { user, apiClient } = useAuth();

  // Child Profiles — loaded from the database, never hardcoded
  const { profiles, setProfiles, isLoading: isLoadingProfiles, refresh: refreshProfiles } = useKidsProfiles();
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [profileModalVisible, setProfileModalVisible] = useState<boolean>(false);

  // Default to the first child that actually exists in the database
  useEffect(() => {
    if (profiles.length === 0) {
      setActiveProfileId(null);
      return;
    }
    if (!activeProfileId || !profiles.some((p) => p.id === activeProfileId)) {
      setActiveProfileId(profiles[0].id);
      setActiveLanguage(profiles[0].preferredLanguage || "en");
    }
  }, [profiles, activeProfileId]);

  // Active Language State
  const [activeLanguage, setActiveLanguage] = useState<KidLanguage>("en");

  // Lesson & Quiz Modal State
  const [selectedEpisode, setSelectedEpisode] = useState<any | null>(null);
  const [quizModalVisible, setQuizModalVisible] = useState<boolean>(false);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;
  const featuredEpisode = DEFAULT_EPISODES[0];
  const localizedFeatured = resolveEpisodeMetadata(featuredEpisode, activeLanguage);

  const handleSelectProfile = (profileId: string) => {
    setActiveProfileId(profileId);
    const chosen = profiles.find((p) => p.id === profileId);
    if (chosen) {
      setActiveLanguage(chosen.preferredLanguage || "en");
    }
  };

  const handleAddProfile = async (newProfile: ChildProfile) => {
    // Persist to the database first, then re-read so the id is the real one.
    try {
      await apiClient.createKidsProfile({
        name: newProfile.name,
        ageGroup: newProfile.ageGroup,
        avatar: newProfile.avatar,
        preferredLanguage: newProfile.preferredLanguage,
      });
      await refreshProfiles();
    } catch (err: any) {
      console.warn("[KidsHome] Could not save child profile:", err?.message);
      // Keep the optimistic local copy so the parent is not blocked offline.
      setProfiles((prev) => [...prev, newProfile]);
      setActiveProfileId(newProfile.id);
      setActiveLanguage(newProfile.preferredLanguage || "en");
    }
  };

  const handleQuizCompleted = (
    episodeId: string,
    scorePercent: number,
    starsEarned: number,
    language: KidLanguage
  ) => {
    setProfiles((prev) =>
      prev.map((prof) => {
        if (prof.id !== activeProfileId) return prof;

        const updatedCompleted = Array.from(new Set([...prof.completedLessons, episodeId]));
        const updatedScores = { ...prof.quizScores, [episodeId]: scorePercent };
        const updatedStars = (prof.stars || 0) + starsEarned;
        const newBadges = evaluateUnlockedBadges(prof, episodeId, language);
        const updatedBadges = Array.from(new Set([...prof.unlockedBadges, ...newBadges]));

        return {
          ...prof,
          completedLessons: updatedCompleted,
          quizScores: updatedScores,
          stars: updatedStars,
          unlockedBadges: updatedBadges,
        };
      })
    );
  };

  if (!isLoadingProfiles && !activeProfile) {
    return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.emptyWrap}>
          <Smile color={colors.kids.secondary} size={44} />
          <Text style={styles.emptyTitle}>No child profiles yet</Text>
          <Text style={styles.emptyText}>
            Add your first child to start the adventure. Their name, age group and language are saved to
            your account, so this screen stays empty until you create one.
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => setProfileModalVisible(true)}
            activeOpacity={0.85}
          >
            <Text style={styles.emptyBtnText}>Add a child</Text>
            <ChevronRight color={colors.neutral.white} size={16} />
          </TouchableOpacity>
        </View>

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

  if (!activeProfile) {
    return (
      <View style={[styles.container, styles.loadingWrap]}>
        <ActivityIndicator color={colors.kids.secondary} size="large" />
        <Text style={styles.loadingText}>Loading your children…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Welcome Banner with Active Child Profile Chip */}
      <View style={styles.hero}>
        <View style={styles.heroTopRow}>
          <TouchableOpacity
            style={styles.childProfileChip}
            onPress={() => setProfileModalVisible(true)}
            activeOpacity={0.8}
          >
            <Smile color={colors.kids.secondary} size={18} />
            <Text style={styles.childProfileChipText}>{activeProfile.name}</Text>
            <ChevronRight color={colors.kids.secondary} size={14} />
          </TouchableOpacity>

          <View style={styles.starsPill}>
            <Star color="#f59e0b" fill="#f59e0b" size={14} />
            <Text style={styles.starsPillText}>{activeProfile.stars || 0} Stars</Text>
          </View>
        </View>

        <Text style={styles.heroGreeting}>Welcome back, {activeProfile.name}!</Text>
        <Text style={styles.heroSubtitle}>
          Choose your language, watch free episodes, and answer fun quizzes!
        </Text>

        {/* 4-Language Switcher Pill Bar */}
        <View style={styles.languageSwitcherRow}>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = activeLanguage === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                style={[styles.langChip, isSelected && styles.langChipActive]}
                onPress={() => setActiveLanguage(lang.code)}
                activeOpacity={0.8}
              >
                <Text style={[styles.langChipText, isSelected && styles.langChipTextActive]}>
                  {lang.nativeName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Daily Challenge Card */}
      <View style={styles.section}>
        <View style={styles.challengeCard}>
          <View style={styles.challengeHeader}>
            <Award color={colors.kids.accent} size={24} />
            <Text style={styles.challengeTitle}>Daily Adventure Goal</Text>
          </View>
          <Text style={styles.challengeDesc}>
            Watch today&apos;s lesson and complete the quiz to earn up to 3 stars!
          </Text>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: activeProfile.completedLessons.length > 0 ? "100%" : "0%" },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {activeProfile.completedLessons.length > 0 ? "1 of 1 Tasks Completed" : "0 of 1 Tasks Completed"}
          </Text>
        </View>
      </View>

      {/* Quick Shortcuts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Shortcuts</Text>
        <View style={styles.shortcutsGrid}>
          <TouchableOpacity
            style={[styles.shortcutBtn, { borderColor: colors.kids.secondary }]}
            onPress={() => router.push("/learn")}
          >
            <BookOpen color={colors.kids.secondary} size={28} />
            <Text style={styles.shortcutLabel}>Adventure Map</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.shortcutBtn, { borderColor: colors.kids.orange }]}
            onPress={() => router.push("/rentals")}
          >
            <Laptop color={colors.kids.orange} size={28} />
            <Text style={styles.shortcutLabel}>Rent Hardware</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.shortcutBtn, { borderColor: colors.kids.accent }]}
            onPress={() => router.push("/hub")}
          >
            <Users color={colors.kids.accent} size={28} />
            <Text style={styles.shortcutLabel}>Creative Hub</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Featured Episode Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured Free Episode</Text>
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardBadge}>Episode {localizedFeatured.episodeNumber}</Text>
            <Text style={styles.topicBadge}>{localizedFeatured.topic}</Text>
          </View>

          <Text style={styles.episodeTitle}>{localizedFeatured.title}</Text>
          <Text style={styles.episodeDesc}>{localizedFeatured.description}</Text>

          <TouchableOpacity
            style={styles.playButton}
            onPress={() => {
              setSelectedEpisode(featuredEpisode);
              setQuizModalVisible(true);
            }}
            activeOpacity={0.85}
          >
            <Play color={colors.neutral.white} size={18} fill={colors.neutral.white} />
            <Text style={styles.playButtonText}>WATCH & TAKE QUIZ</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Lesson & Quiz Modal */}
      <LessonQuizModal
        visible={quizModalVisible}
        episode={selectedEpisode}
        currentLanguage={activeLanguage}
        onClose={() => {
          setQuizModalVisible(false);
          setSelectedEpisode(null);
        }}
        onLanguageChange={(lang) => setActiveLanguage(lang)}
        onQuizCompleted={handleQuizCompleted}
      />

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
  container: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  loadingWrap: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.neutral.gray500,
  },
  emptyWrap: {
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.neutral.gray500,
    textAlign: "center",
  },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.kids.secondary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 14,
    marginTop: 6,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  hero: {
    padding: 20,
    backgroundColor: colors.neutral.white,
    borderBottomWidth: 4,
    borderBottomColor: colors.kids.pinkLight,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  childProfileChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.kids.bg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.kids.pinkLight,
  },
  childProfileChipText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
  },
  starsPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fef3c7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  starsPillText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#d97706",
  },
  heroGreeting: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 12,
  },
  languageSwitcherRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  langChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.kids.bg,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
  },
  langChipActive: {
    backgroundColor: colors.kids.secondary,
    borderColor: colors.kids.secondary,
  },
  langChipText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  langChipTextActive: {
    color: colors.neutral.white,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 12,
  },
  challengeCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  challengeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  challengeTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  challengeDesc: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 16,
    marginBottom: 12,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.kids.bg,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: colors.kids.accent,
  },
  progressText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.kids.accent,
    marginTop: 6,
    textAlign: "right",
  },
  shortcutsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  shortcutBtn: {
    flex: 1,
    backgroundColor: colors.neutral.white,
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    gap: 6,
  },
  shortcutLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    textAlign: "center",
  },
  card: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  cardBadge: {
    backgroundColor: colors.kids.pinkLight,
    color: colors.kids.accent,
    fontWeight: "bold",
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  topicBadge: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.kids.secondary,
  },
  episodeTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  episodeDesc: {
    fontSize: 13,
    color: colors.neutral.gray600,
    marginTop: 4,
    lineHeight: 18,
    marginBottom: 16,
  },
  playButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.kids.secondary,
    paddingVertical: 12,
    borderRadius: 14,
  },
  playButtonText: {
    color: colors.neutral.white,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
});
