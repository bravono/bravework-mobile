import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  Play,
  Check,
  Lock,
  Star,
  Award,
  Sparkles,
  ChevronRight,
  BookOpen,
} from "lucide-react-native";
import {
  KidEpisode,
  KidLanguage,
  SUPPORTED_LANGUAGES,
  DEFAULT_EPISODES,
  DEFAULT_CHILD_PROFILES,
  resolveEpisodeMetadata,
  evaluateUnlockedBadges,
  ChildProfile,
} from "../../utils/kidsData";
import LessonQuizModal from "../../components/LessonQuizModal";

export default function KidsLearnScreen() {
  const [activeLanguage, setActiveLanguage] = useState<KidLanguage>("en");
  const [completedEpisodeIds, setCompletedEpisodeIds] = useState<string[]>(["ep-1"]);
  const [episodeScores, setEpisodeScores] = useState<Record<string, number>>({ "ep-1": 100 });
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(["badge-alphabet"]);

  // Modal State
  const [selectedEpisode, setSelectedEpisode] = useState<KidEpisode | null>(null);
  const [quizModalVisible, setQuizModalVisible] = useState<boolean>(false);

  const handleOpenEpisode = (episode: KidEpisode) => {
    setSelectedEpisode(episode);
    setQuizModalVisible(true);
  };

  const handleQuizCompleted = (
    episodeId: string,
    scorePercent: number,
    starsEarned: number,
    language: KidLanguage
  ) => {
    setCompletedEpisodeIds((prev) => Array.from(new Set([...prev, episodeId])));
    setEpisodeScores((prev) => ({ ...prev, [episodeId]: scorePercent }));

    const dummyProfile: ChildProfile = {
      id: "active",
      name: "Explorer",
      ageGroup: "4-6",
      avatar: "Lion",
      preferredLanguage: language,
      completedLessons: completedEpisodeIds,
      quizScores: episodeScores,
      stars: 0,
      unlockedBadges,
    };
    const newBadges = evaluateUnlockedBadges(dummyProfile, episodeId, language);
    if (newBadges.length > 0) {
      setUnlockedBadges((prev) => Array.from(new Set([...prev, ...newBadges])));
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Learning Adventure Map</Text>
        <Text style={styles.subtitle}>
          Watch free lessons in your language, answer quizzes, and unlock islands!
        </Text>

        {/* 4-Language Switcher */}
        <View style={styles.langSelectorRow}>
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

      {/* Sequential Milestone Road */}
      <View style={styles.timeline}>
        {DEFAULT_EPISODES.map((ep, idx) => {
          const isCompleted = completedEpisodeIds.includes(ep.id);
          const isUnlocked = idx === 0 || completedEpisodeIds.includes(DEFAULT_EPISODES[idx - 1]?.id);
          const localized = resolveEpisodeMetadata(ep, activeLanguage);
          const score = episodeScores[ep.id];

          return (
            <View key={ep.id} style={styles.stepContainer}>
              <View style={styles.nodeColumn}>
                <View
                  style={[
                    styles.nodeCircle,
                    isCompleted
                      ? styles.nodeCircleCompleted
                      : isUnlocked
                      ? styles.nodeCircleActive
                      : styles.nodeCircleLocked,
                  ]}
                >
                  {isCompleted ? (
                    <Check color={colors.neutral.white} size={20} strokeWidth={3} />
                  ) : isUnlocked ? (
                    <Text style={styles.nodeNum}>{ep.episodeNumber}</Text>
                  ) : (
                    <Lock color={colors.neutral.gray400} size={16} />
                  )}
                </View>
                {idx < DEFAULT_EPISODES.length - 1 && <View style={styles.nodeLine} />}
              </View>

              <TouchableOpacity
                style={[styles.stepCard, !isUnlocked && styles.stepCardLocked]}
                onPress={() => isUnlocked && handleOpenEpisode(ep)}
                disabled={!isUnlocked}
                activeOpacity={0.85}
              >
                <View style={styles.stepCardHeader}>
                  <Text style={styles.episodeNumberTag}>Episode {ep.episodeNumber}</Text>
                  {isCompleted && score !== undefined && (
                    <View style={styles.scoreBadge}>
                      <Star color="#f59e0b" fill="#f59e0b" size={12} />
                      <Text style={styles.scoreBadgeText}>{score}%</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.stepTitle}>{localized.title}</Text>
                <Text style={styles.stepTopic}>{localized.topic}</Text>
                <Text style={styles.stepDesc} numberOfLines={2}>
                  {localized.description}
                </Text>

                {isUnlocked ? (
                  <View style={styles.cardCtaRow}>
                    <View style={styles.ctaPill}>
                      <Play color={colors.kids.secondary} size={12} fill={colors.kids.secondary} />
                      <Text style={styles.ctaPillText}>
                        {isCompleted ? "Rewatch & Quiz" : "Watch & Take Quiz"}
                      </Text>
                    </View>
                    <ChevronRight color={colors.kids.secondary} size={16} />
                  </View>
                ) : (
                  <Text style={styles.lockedHint}>Complete Episode {ep.episodeNumber - 1} to unlock</Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    color: colors.neutral.gray600,
    marginBottom: 16,
    textAlign: "center",
    lineHeight: 18,
  },
  langSelectorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "center",
  },
  langChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: colors.neutral.white,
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
  timeline: {
    paddingHorizontal: 4,
  },
  stepContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  nodeColumn: {
    alignItems: "center",
    marginRight: 14,
  },
  nodeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.neutral.white,
    elevation: 3,
  },
  nodeCircleCompleted: {
    backgroundColor: "#16a34a",
  },
  nodeCircleActive: {
    backgroundColor: colors.kids.secondary,
  },
  nodeCircleLocked: {
    backgroundColor: colors.neutral.gray200,
  },
  nodeNum: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 16,
  },
  nodeLine: {
    width: 4,
    flex: 1,
    backgroundColor: colors.kids.pinkLight,
    marginVertical: 4,
    borderRadius: 2,
  },
  stepCard: {
    flex: 1,
    backgroundColor: colors.neutral.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  stepCardLocked: {
    opacity: 0.6,
    backgroundColor: "#f8fafc",
  },
  stepCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  episodeNumberTag: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.kids.secondary,
    textTransform: "uppercase",
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fef3c7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  scoreBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#d97706",
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  stepTopic: {
    fontSize: 12,
    color: colors.kids.orange,
    fontWeight: "bold",
    marginTop: 2,
  },
  stepDesc: {
    fontSize: 12,
    color: colors.neutral.gray600,
    marginTop: 4,
    lineHeight: 16,
  },
  cardCtaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
  },
  ctaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ctaPillText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.kids.secondary,
  },
  lockedHint: {
    fontSize: 11,
    color: colors.neutral.gray400,
    marginTop: 8,
    fontStyle: "italic",
  },
});
