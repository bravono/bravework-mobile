import React from "react";
import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";

export default function LearnScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bravework Academy</Text>
        <Text style={styles.headerSubtitle}>Advance your skills with classes taught by industry instructors.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Enrolled Courses</Text>
        
        {/* Mock course card */}
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <View style={styles.meta}>
              <Text style={styles.courseLevel}>Beginner</Text>
              <Text style={styles.courseTitle}>Introduction to 3D Modeling with Blender</Text>
              <Text style={styles.duration}>12 Chapters • 6 Weeks</Text>
            </View>
          </View>
          
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBarFill, { width: "35%" }]} />
            </View>
            <Text style={styles.progressText}>35% Complete</Text>
          </View>

          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Continue Learning</Text>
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
  header: {
    padding: 24,
    backgroundColor: colors.primary.DEFAULT,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.neutral.gray100,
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
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  meta: {
    flex: 1,
  },
  courseLevel: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.tertiary.DEFAULT,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 8,
  },
  duration: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBarBackground: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.neutral.gray200,
    marginBottom: 6,
  },
  progressBarFill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary.DEFAULT,
  },
  progressText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    fontWeight: "600",
  },
  button: {
    backgroundColor: colors.secondary.DEFAULT,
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
