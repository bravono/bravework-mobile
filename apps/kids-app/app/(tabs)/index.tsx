import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";

export default function EpisodesScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.emoji}>🌟 📚 🎬</Text>
        <Text style={styles.heroTitle}>Fun 3D Adventures That Teach!</Text>
        <Text style={styles.heroSubtitle}>Choose a lesson video to begin your adventure path!</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured Episodes</Text>
        
        {/* Playful episode card */}
        <View style={styles.card}>
          <Text style={styles.cardBadge}>Lesson 1</Text>
          <Text style={styles.episodeTitle}>Welcome to ABC Adventure 🍎</Text>
          <Text style={styles.episodeDesc}>Learn spelling and letter sounds with character animations!</Text>
          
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

          <TouchableOpacity style={styles.playButton}>
            <Text style={styles.playButtonText}>▶ WATCH NOW</Text>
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
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderBottomWidth: 4,
    borderBottomColor: colors.kids.pinkLight,
  },
  emoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
    color: colors.neutral.gray900,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: colors.neutral.gray500,
    textAlign: "center",
    lineHeight: 20,
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 16,
  },
  card: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
    shadowColor: colors.kids.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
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
    backgroundColor: colors.kids.primary,
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    borderBottomWidth: 4,
    borderBottomColor: "#166534", // Dark green shade for 3D press effect
  },
  playButtonText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 15,
  },
});
