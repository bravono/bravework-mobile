import React from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Linking,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Share2,
  User,
  X,
} from "lucide-react-native";
import type { AcademyCourseDefinition } from "../../utils/academyData";
import { shareCourse } from "../../utils/shareUtils";

export interface CourseDetailsModalProps {
  visible: boolean;
  course: AcademyCourseDefinition | null;
  onClose: () => void;
  onEnroll?: (courseId: string) => void;
  /** Cross-sell: hand the learner to the Studio "build it for you" wizard. */
  onRequestBuild?: () => void;
  accentColor?: string;
}

/**
 * Full in-app course details sheet: everything about the course (syllabus,
 * tools, skills, tuition, instructor) without leaving the app.
 */
export default function CourseDetailsModal({
  visible,
  course,
  onClose,
  onEnroll,
  onRequestBuild,
  accentColor = colors.primary.DEFAULT,
}: CourseDetailsModalProps) {
  if (!course) return null;

  const modules = Array.isArray(course.syllabusModules) ? course.syllabusModules : [];
  const totalLessons = modules.reduce((sum, m) => sum + (m.lessonsCount || 0), 0);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerTextCol}>
              <Text style={styles.categoryText} numberOfLines={1}>
                {course.category} • {course.level}
              </Text>
              <Text style={styles.title} numberOfLines={2}>
                {course.title}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel="Close course details">
              <X color={colors.neutral.gray700} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
            {course.tagline ? <Text style={styles.tagline}>{course.tagline}</Text> : null}
            <Text style={styles.description}>{course.description}</Text>

            <View style={styles.metaGrid}>
              <View style={styles.metaBox}>
                <User color={accentColor} size={16} />
                <Text style={styles.metaLabel}>Instructor</Text>
                <Text style={styles.metaValue} numberOfLines={2}>
                  {course.instructor}
                </Text>
              </View>
              <View style={styles.metaBox}>
                <Clock color={accentColor} size={16} />
                <Text style={styles.metaLabel}>Duration</Text>
                <Text style={styles.metaValue}>{course.duration}</Text>
              </View>
              <View style={styles.metaBox}>
                <BookOpen color={accentColor} size={16} />
                <Text style={styles.metaLabel}>Curriculum</Text>
                <Text style={styles.metaValue}>
                  {modules.length} modules • {totalLessons || course.chaptersCount} lessons
                </Text>
              </View>
              <View style={styles.metaBox}>
                <Award color={accentColor} size={16} />
                <Text style={styles.metaLabel}>Tuition</Text>
                <Text style={styles.metaValue}>{course.price}</Text>
              </View>
            </View>

            {course.skillsLearned?.length ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>What you will learn</Text>
                {course.skillsLearned.map((skill, idx) => (
                  <View key={idx} style={styles.checkRow}>
                    <CheckCircle2 color={accentColor} size={14} />
                    <Text style={styles.checkText}>{skill}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {course.software?.length ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{"Software & Tools"}</Text>
                <View style={styles.chipRow}>
                  {course.software.map((tool, idx) => (
                    <View key={idx} style={styles.chip}>
                      <Text style={styles.chipText}>{tool}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {modules.length ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Course Curriculum</Text>
                {modules.map((module) => (
                  <View key={module.moduleNumber} style={styles.moduleCard}>
                    <Text style={styles.moduleTitle}>
                      Module {module.moduleNumber}: {module.title}
                    </Text>
                    <Text style={styles.moduleMeta}>{module.lessonsCount} lessons</Text>
                    {module.description ? <Text style={styles.moduleDesc}>{module.description}</Text> : null}
                    {module.topics?.map((topic, tIdx) => (
                      <View key={tIdx} style={styles.topicRow}>
                        <View style={[styles.topicBullet, { backgroundColor: accentColor }]} />
                        <Text style={styles.topicText}>{topic}</Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            ) : null}

            {course.detailsUrl ? (
              <TouchableOpacity
                style={styles.linkBtn}
                onPress={() => Linking.openURL(course.detailsUrl as string).catch(() => {})}
              >
                <Text style={[styles.linkBtnText, { color: accentColor }]}>Open course page on the web</Text>
              </TouchableOpacity>
            ) : null}

            {/* Cross-sell: the same skills, delivered by the studio */}
            {onRequestBuild ? (
              <View style={styles.crossSell}>
                <View style={styles.crossSellTextCol}>
                  <Text style={styles.crossSellTitle}>Need us to build it for you?</Text>
                  <Text style={styles.crossSellSub}>
                    Skip the learning curve — our studio team ships it. Proposals in 24 hours.
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.crossSellBtn}
                  onPress={onRequestBuild}
                  activeOpacity={0.85}
                  accessibilityLabel="Request a build quote from Bravework Studio"
                >
                  <Briefcase color={colors.secondary.DEFAULT} size={14} />
                  <Text style={styles.crossSellBtnText}>Get a quote</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => shareCourse(course)} activeOpacity={0.8}>
              <Share2 color={colors.secondary.DEFAULT} size={16} />
              <Text style={styles.secondaryBtnText}>Share</Text>
            </TouchableOpacity>
            {onEnroll ? (
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: accentColor }]}
                onPress={() => {
                  onClose();
                  onEnroll(course.id);
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>Enroll Now</Text>
              </TouchableOpacity>
            ) : null}
          </View>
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
    maxHeight: "92%",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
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
    flexGrow: 0,
  },
  bodyContent: {
    padding: 18,
    paddingBottom: 8,
  },
  tagline: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray700,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.neutral.gray600,
  },
  metaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  metaBox: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 10,
    gap: 2,
  },
  metaLabel: {
    fontSize: 10,
    color: colors.neutral.gray500,
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  metaValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  section: {
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 8,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  checkText: {
    flex: 1,
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 17,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    backgroundColor: colors.neutral.gray100,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  moduleCard: {
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  moduleTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  moduleMeta: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  moduleDesc: {
    fontSize: 11,
    color: colors.neutral.gray600,
    marginTop: 4,
    lineHeight: 16,
  },
  topicRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  topicBullet: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  topicText: {
    flex: 1,
    fontSize: 11,
    color: colors.neutral.gray700,
  },
  linkBtn: {
    marginTop: 14,
    paddingVertical: 10,
    alignItems: "center",
  },
  linkBtnText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  crossSell: {
    marginTop: 16,
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  crossSellTextCol: {
    gap: 3,
  },
  crossSellTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: colors.secondary.DEFAULT,
  },
  crossSellSub: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.neutral.gray600,
  },
  crossSellBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.secondary.DEFAULT,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  crossSellBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  footer: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  primaryBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
