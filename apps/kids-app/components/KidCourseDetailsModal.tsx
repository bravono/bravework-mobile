import React from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "@bravework/theme";
import { Clock, GraduationCap, Layers, Sparkles, X } from "lucide-react-native";
import type { KidCourse } from "../utils/kidsData";

export interface KidCourseDetailsModalProps {
  visible: boolean;
  course: KidCourse | null;
  onClose: () => void;
  onEnroll?: (course: KidCourse) => void;
  isEnrolling?: boolean;
}

/**
 * In-app course details for a kids course loaded from the database.
 * Nothing here is hardcoded: every line comes from the course row.
 */
export default function KidCourseDetailsModal({
  visible,
  course,
  onClose,
  onEnroll,
  isEnrolling,
}: KidCourseDetailsModalProps) {
  if (!course) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <GraduationCap color="#DB2777" size={20} />
            </View>
            <View style={{ flex: 1 }}>
              {course.category ? <Text style={styles.category}>{course.category}</Text> : null}
              <Text style={styles.title} numberOfLines={2}>
                {course.title}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel="Close">
              <X color={colors.neutral.gray700} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <View style={styles.metaRow}>
              {course.ageGroup ? (
                <View style={styles.metaPill}>
                  <Sparkles color="#DB2777" size={12} />
                  <Text style={styles.metaPillText}>{course.ageGroup}</Text>
                </View>
              ) : null}
              {course.duration ? (
                <View style={styles.metaPill}>
                  <Clock color={colors.neutral.gray600} size={12} />
                  <Text style={styles.metaPillText}>{course.duration}</Text>
                </View>
              ) : null}
              {course.level ? (
                <View style={styles.metaPill}>
                  <Layers color={colors.neutral.gray600} size={12} />
                  <Text style={styles.metaPillText}>{course.level}</Text>
                </View>
              ) : null}
            </View>

            {course.description ? (
              <Text style={styles.description}>{course.description}</Text>
            ) : null}

            {course.skills.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>What they will learn</Text>
                <View style={styles.chipRow}>
                  {course.skills.map((skill, idx) => (
                    <View key={idx} style={styles.chip}>
                      <Text style={styles.chipText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {course.tools.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Tools used</Text>
                <View style={styles.chipRow}>
                  {course.tools.map((tool, idx) => (
                    <View key={idx} style={[styles.chip, styles.chipTools]}>
                      <Text style={styles.chipText}>{tool}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {course.price ? (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Course fee</Text>
                <Text style={styles.priceValue}>{course.price}</Text>
              </View>
            ) : null}
          </ScrollView>

          {onEnroll ? (
            <TouchableOpacity
              style={styles.ctaBtn}
              onPress={() => onEnroll(course)}
              disabled={!!isEnrolling}
              activeOpacity={0.85}
            >
              <Text style={styles.ctaBtnText}>{isEnrolling ? "Enrolling…" : "Enrol this child"}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 10,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#fce7f3",
    alignItems: "center",
    justifyContent: "center",
  },
  category: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#DB2777",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    paddingBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.neutral.gray100,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  metaPillText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  description: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.neutral.gray700,
  },
  section: {
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    backgroundColor: "#fce7f3",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipTools: {
    backgroundColor: colors.neutral.gray100,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray800,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray600,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  ctaBtn: {
    backgroundColor: "#DB2777",
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 8,
  },
  ctaBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
