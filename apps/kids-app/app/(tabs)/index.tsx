import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/auth";
import { Play, BookOpen, Laptop, Users, Award, User } from "lucide-react-native";

export default function KidsHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const explorerName = user?.name ? user.name.split(" ")[0] : "Explorer";

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Welcome Banner */}
      <View style={styles.hero}>
        <Text style={styles.heroGreeting}>Welcome back, {explorerName}!</Text>
        <Text style={styles.heroSubtitle}>
          Choose an activity or continue your learning adventure.
        </Text>
        {user && (
          <View style={styles.heroUserChip}>
            <User color={colors.kids.accent} size={14} />
            <Text style={styles.heroUserChipText} numberOfLines={1}>
              Parent Account: {user.name || user.fullName || user.email}
            </Text>
          </View>
        )}
      </View>

      {/* Daily Challenge Card */}
      <View style={styles.section}>
        <View style={styles.challengeCard}>
          <View style={styles.challengeHeader}>
            <Award color={colors.kids.accent} size={24} />
            <Text style={styles.challengeTitle}>Daily Adventure Goal</Text>
          </View>
          <Text style={styles.challengeDesc}>
            Watch 1 lesson episode and answer 1 roadmap quiz today to earn a new star.
          </Text>
          <View style={styles.progressBarBg}>
            <View style={styles.progressBarFill} />
          </View>
          <Text style={styles.progressText}>0 of 2 Tasks Completed</Text>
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
            <Text style={styles.shortcutLabel}>Start Learning</Text>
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

      {/* Featured Lesson Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured Episode</Text>
        <View style={styles.card}>
          <Text style={styles.cardBadge}>Lesson 1</Text>
          <Text style={styles.episodeTitle}>Welcome to ABC Adventure</Text>
          <Text style={styles.episodeDesc}>
            Learn spelling and letter sounds with interactive animated characters.
          </Text>
          
          <View style={styles.languageRow}>
            <Text style={styles.langLabel}>Languages:</Text>
            <View style={styles.languages}>
              {["EN", "HA", "IB", "YO"].map((lang) => (
                <View key={lang} style={styles.langBadge}>
                  <Text style={styles.langBadgeText}>{lang}</Text>
                </View>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.playButton} onPress={() => router.push("/learn")}>
            <Play color={colors.neutral.white} size={18} fill={colors.neutral.white} />
            <Text style={styles.playButtonText}>WATCH NOW</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  hero: {
    padding: 24,
    backgroundColor: colors.neutral.white,
    borderBottomWidth: 4,
    borderBottomColor: colors.kids.pinkLight,
  },
  heroGreeting: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 14,
    color: colors.neutral.gray500,
    lineHeight: 20,
  },
  heroUserChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.kids.pinkLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    alignSelf: "flex-start",
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: colors.kids.accent,
  },
  heroUserChipText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.kids.accent,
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
  challengeCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
  },
  challengeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.kids.accent,
  },
  challengeDesc: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 16,
  },
  progressBarBg: {
    height: 12,
    backgroundColor: colors.neutral.gray100,
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBarFill: {
    height: "100%",
    width: "0%",
    backgroundColor: colors.kids.primary,
  },
  progressText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray500,
  },
  shortcutsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  shortcutBtn: {
    flex: 1,
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    gap: 8,
  },
  shortcutLabel: {
    fontSize: 11,
    fontWeight: "900",
    color: colors.neutral.gray900,
    textAlign: "center",
  },
  card: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
  },
  cardBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.kids.secondary,
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 12,
  },
  episodeTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 8,
  },
  episodeDesc: {
    fontSize: 14,
    color: colors.neutral.gray500,
    lineHeight: 20,
    marginBottom: 16,
  },
  languageRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  langLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginRight: 8,
  },
  languages: {
    flexDirection: "row",
    gap: 6,
  },
  langBadge: {
    backgroundColor: colors.kids.pinkLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  langBadgeText: {
    fontSize: 10,
    fontWeight: "900",
    color: colors.kids.accent,
  },
  playButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.kids.primary,
    paddingVertical: 14,
    borderRadius: 20,
    borderBottomWidth: 4,
    borderBottomColor: "#166534",
  },
  playButtonText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 15,
  },
});
