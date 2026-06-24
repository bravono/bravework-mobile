import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";

export default function ProjectsScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Track Your Creative Process</Text>
        <Text style={styles.heroSubtitle}>View progress milestones, upload design brief assets, and accept custom offers.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Projects</Text>
        
        {/* Mock project card */}
        <View style={styles.card}>
          <Text style={styles.projectTitle}>3D Character Animation Campaign</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: colors.status.warning }]}>
              <Text style={styles.badgeText}>In Progress</Text>
            </View>
            <Text style={styles.trackingText}>ID: BWS-9304</Text>
          </View>
          <Text style={styles.descText}>Milestone 2/5: Rigging & Initial Pose Approvals.</Text>
          
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>View Timeline Detail</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  hero: {
    padding: 24,
    backgroundColor: colors.secondary.DEFAULT,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: colors.neutral.gray200,
    lineHeight: 20,
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 16,
  },
  card: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  projectTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.dark,
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
  },
  badgeText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  trackingText: {
    color: colors.neutral.gray500,
    fontSize: 12,
  },
  descText: {
    color: colors.neutral.gray900,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  button: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
});
