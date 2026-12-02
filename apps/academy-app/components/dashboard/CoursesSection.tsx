import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import { GraduationCap, BookOpen, Clock, User, ChevronRight } from "lucide-react-native";
import { Course } from "../../types/dashboard";

interface CoursesSectionProps {
  courses: Course[];
  onCoursePress?: (course: Course) => void;
}

export default function CoursesSection({ courses, onCoursePress }: CoursesSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>My Enrolled Courses ({courses.length})</Text>

      {courses.length === 0 ? (
        <View style={styles.emptyCard}>
          <GraduationCap color={colors.neutral.gray500} size={36} />
          <Text style={styles.emptyTitle}>No Courses Enrolled</Text>
          <Text style={styles.emptySubtitle}>
            Browse Bravework Academy courses to advance your 3D animation, VFX, and game design skills.
          </Text>
        </View>
      ) : (
        courses.map((course) => {
          const progress = Math.min(Math.max(course.progress || 0, 0), 100);
          return (
            <TouchableOpacity
              key={course.id}
              style={styles.courseCard}
              onPress={() => onCoursePress?.(course)}
              activeOpacity={0.8}
            >
              <View style={styles.topRow}>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelBadgeText}>{course.level || "Beginner"}</Text>
                </View>
                {course.category ? (
                  <Text style={styles.categoryText}>{course.category}</Text>
                ) : null}
              </View>

              <Text style={styles.courseTitle}>{course.title}</Text>

              {course.description ? (
                <Text style={styles.descText} numberOfLines={2}>
                  {course.description}
                </Text>
              ) : null}

              {course.instructor ? (
                <View style={styles.instructorRow}>
                  <User color={colors.neutral.gray500} size={14} />
                  <Text style={styles.instructorText}>Instructor: {course.instructor}</Text>
                </View>
              ) : null}

              {/* Progress Bar */}
              <View style={styles.progressContainer}>
                <View style={styles.progressHeaderRow}>
                  <Text style={styles.progressLabel}>Course Completion</Text>
                  <Text style={styles.progressValueText}>{progress}%</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                </View>
              </View>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => onCoursePress?.(course)}
              >
                <Text style={styles.actionBtnText}>
                  {progress > 0 ? "Continue Learning" : "Start Course"}
                </Text>
                <ChevronRight color={colors.neutral.white} size={16} />
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 12,
  },
  courseCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 12,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  levelBadge: {
    backgroundColor: "#fff7ed",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  levelBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.tertiary.DEFAULT,
    textTransform: "uppercase",
  },
  categoryText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    fontWeight: "500",
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 6,
  },
  descText: {
    fontSize: 13,
    color: colors.neutral.gray700,
    lineHeight: 18,
    marginBottom: 10,
  },
  instructorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  instructorText: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  progressContainer: {
    marginBottom: 14,
  },
  progressHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray500,
    textTransform: "uppercase",
  },
  progressValueText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.neutral.gray200,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 3,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  actionBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  emptyCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 4,
    textAlign: "center",
    lineHeight: 18,
  },
});
