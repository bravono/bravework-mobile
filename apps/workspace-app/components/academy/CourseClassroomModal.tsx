import React, { useState, useEffect, useCallback } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  GraduationCap,
  CheckCircle,
  Circle,
  Video,
  PlayCircle,
  Award,
  Calendar,
  Clock,
  User,
  ChevronRight,
  X,
  BookOpen,
  Sparkles,
} from "lucide-react-native";
import { useAuth } from "../../context/auth";
import { Course, CourseSession } from "../../types/dashboard";
import { formatDateTime } from "../../utils/formatters";

interface CourseClassroomModalProps {
  visible: boolean;
  course: Course | null;
  allCourses?: Course[];
  onClose: () => void;
  onProgressChange?: () => void;
}

export default function CourseClassroomModal({
  visible,
  course,
  allCourses = [],
  onClose,
  onProgressChange,
}: CourseClassroomModalProps) {
  const { apiClient } = useAuth();

  const [loading, setLoading] = useState<boolean>(true);
  const [completedSessions, setCompletedSessions] = useState<Set<number>>(new Set());
  const [progress, setProgress] = useState<number>(0);
  const [isCertificateAvailable, setIsCertificateAvailable] = useState<boolean>(false);
  const [certificateLoading, setCertificateLoading] = useState<boolean>(false);
  const [introWatched, setIntroWatched] = useState<boolean>(false);

  // Fetch live progress from API
  const fetchProgress = useCallback(async () => {
    if (!course?.id) return;
    setLoading(true);
    try {
      const progressData = await apiClient.getCourseProgress(course.id);
      if (progressData) {
        setCompletedSessions(new Set(progressData.completedSessions || []));
        setProgress(progressData.progressPercentage || 0);
        setIsCertificateAvailable(Boolean(progressData.allSessionsComplete));
      }
    } catch (err: any) {
      console.warn("[CourseClassroomModal] Could not fetch remote progress:", err.message);
      // Local fallback based on course.progress
      const initialProgress = Math.min(Math.max(course.progress || 0, 0), 100);
      setProgress(initialProgress);
      if (initialProgress >= 100) {
        setIsCertificateAvailable(true);
      }
    } finally {
      setLoading(false);
    }
  }, [course?.id, course?.progress, apiClient]);

  useEffect(() => {
    if (visible && course) {
      setIntroWatched(Boolean(course.introVideoWatched));
      fetchProgress();
    }
  }, [visible, course, fetchProgress]);

  if (!course) return null;

  // Build sessions list
  const defaultSessions: CourseSession[] = course.sessionGroup && course.sessionGroup.length > 0
    ? course.sessionGroup
    : [
        {
          id: 1,
          label: "Session 1: Fundamentals and Software Setup",
          datetime: course.startDate || new Date().toISOString(),
          duration: 60,
        },
        {
          id: 2,
          label: "Session 2: Core Workflows and Project Pipeline",
          datetime: new Date(Date.now() + 86400000 * 2).toISOString(),
          duration: 90,
        },
        {
          id: 3,
          label: "Session 3: Advanced Techniques and Asset Creation",
          datetime: new Date(Date.now() + 86400000 * 4).toISOString(),
          duration: 90,
        },
        {
          id: 4,
          label: "Session 4: Final Deliverables and Portfolio Review",
          datetime: course.endDate || new Date(Date.now() + 86400000 * 7).toISOString(),
          duration: 120,
        },
      ];

  const totalSessionsCount = defaultSessions.length;

  // Toggle individual session completion
  const handleToggleSession = async (sessionId: number | string) => {
    const numericId = typeof sessionId === "number" ? sessionId : parseInt(sessionId, 10);
    if (isNaN(numericId)) return;

    const isCurrentlyCompleted = completedSessions.has(numericId);
    const newSet = new Set(completedSessions);

    if (isCurrentlyCompleted) {
      newSet.delete(numericId);
    } else {
      newSet.add(numericId);
    }

    setCompletedSessions(newSet);
    const newProgress = Math.round((newSet.size / totalSessionsCount) * 100);
    setProgress(newProgress);
    const allDone = newSet.size >= totalSessionsCount;
    setIsCertificateAvailable(allDone);

    try {
      await apiClient.completeSession(numericId, !isCurrentlyCompleted);
      onProgressChange?.();
    } catch (err: any) {
      console.warn("[CourseClassroomModal] Error saving session status:", err.message);
    }
  };

  // Toggle intro video watched
  const handleToggleIntroWatched = async () => {
    const nextState = !introWatched;
    setIntroWatched(nextState);
    try {
      await apiClient.updateIntroWatched(course.id, nextState);
      onProgressChange?.();
    } catch (err: any) {
      console.warn("[CourseClassroomModal] Error updating intro video state:", err.message);
    }
  };

  // Launch video link
  const handleOpenVideoUrl = (url: string) => {
    if (!url) return;
    Linking.openURL(url).catch(() => {
      Alert.alert("Error", "Could not open video player link.");
    });
  };

  // Launch live session join link
  const handleJoinLiveSession = (link?: string) => {
    if (!link) {
      Alert.alert("Live Class", "The instructor will post the live meeting link 15 minutes prior to class start.");
      return;
    }
    Linking.openURL(link).catch(() => {
      Alert.alert("Error", "Could not open live classroom link.");
    });
  };

  // Launch recording replay link
  const handleWatchReplay = (recordingLink?: string) => {
    if (!recordingLink) {
      Alert.alert("Replay Processing", "Session recording is being processed and will be available shortly.");
      return;
    }
    Linking.openURL(recordingLink).catch(() => {
      Alert.alert("Error", "Could not open recording link.");
    });
  };

  // Download PDF certificate
  const handleDownloadCertificate = async () => {
    if (!isCertificateAvailable) {
      Alert.alert("Certificate Locked", "Please complete all syllabus sessions to generate your official course certificate.");
      return;
    }

    setCertificateLoading(true);
    const downloadUrl = apiClient.getCertificateDownloadUrl(course.id);

    try {
      await Linking.openURL(downloadUrl);
    } catch {
      Alert.alert("Certificate Download", `Direct download link: ${downloadUrl}`);
    } finally {
      setCertificateLoading(false);
    }
  };

  // Determine next tier recommendations
  const getNextTierRecommendations = () => {
    const currentLevel = course.level || "Beginner";
    const recommendations: { level: string; course: Course | null }[] = [];

    if (currentLevel === "Beginner") {
      const intermediate = allCourses.find((c) => c.level === "Intermediate" && String(c.id) !== String(course.id));
      if (intermediate) recommendations.push({ level: "Intermediate", course: intermediate });
    } else if (currentLevel === "Intermediate") {
      const advance = allCourses.find((c) => c.level === "Advance" && String(c.id) !== String(course.id));
      if (advance) recommendations.push({ level: "Advance", course: advance });
    }

    return recommendations;
  };

  const nextTierRecommendations = getNextTierRecommendations();

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View style={styles.modalScreen}>
        {/* Modal Navigation Header */}
        <View style={styles.navHeader}>
          <View style={styles.navHeaderLeft}>
            <GraduationCap color={colors.primary.DEFAULT} size={22} />
            <Text style={styles.navHeaderTitle}>Classroom & Curriculum</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <X color={colors.neutral.white} size={20} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Course Hero Banner */}
          <View style={styles.heroCard}>
            <View style={styles.heroBadgeRow}>
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>{course.level || "Beginner"}</Text>
              </View>
              {course.category ? (
                <Text style={styles.categoryBadgeText}>{course.category}</Text>
              ) : null}
            </View>

            <Text style={styles.heroTitle}>{course.title}</Text>

            {course.description ? (
              <Text style={styles.heroDesc}>{course.description}</Text>
            ) : null}

            <View style={styles.heroMetaRow}>
              {course.instructor ? (
                <View style={styles.metaItem}>
                  <User color={colors.neutral.gray200} size={14} />
                  <Text style={styles.metaItemText}>Instructor: {course.instructor}</Text>
                </View>
              ) : null}
              {course.duration ? (
                <View style={styles.metaItem}>
                  <Clock color={colors.neutral.gray200} size={14} />
                  <Text style={styles.metaItemText}>{course.duration}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Progress Tracker Card */}
          <View style={styles.progressCard}>
            <View style={styles.progressHeaderRow}>
              <Text style={styles.progressSectionTitle}>Your Learning Progress</Text>
              <Text style={styles.progressPercentText}>{progress}%</Text>
            </View>

            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
            </View>

            <Text style={styles.progressSubText}>
              {completedSessions.size} of {totalSessionsCount} sessions completed
            </Text>

            {/* Certificate Unlock Banner */}
            {isCertificateAvailable ? (
              <View style={styles.certificateUnlockedBox}>
                <Award color="#eab308" size={24} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.certificateUnlockedTitle}>Certificate Unlocked</Text>
                  <Text style={styles.certificateUnlockedSub}>
                    Congratulations on completing all required syllabus chapters.
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.downloadCertBtn}
                  onPress={handleDownloadCertificate}
                  disabled={certificateLoading}
                  activeOpacity={0.8}
                >
                  {certificateLoading ? (
                    <ActivityIndicator size="small" color={colors.neutral.white} />
                  ) : (
                    <Text style={styles.downloadCertBtnText}>Download PDF</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.certificateLockedBox}>
                <Award color={colors.neutral.gray500} size={18} />
                <Text style={styles.certificateLockedText}>
                  Complete 100% of sessions to unlock your official graduation certificate.
                </Text>
              </View>
            )}
          </View>

          {/* Intro Video / Workspace Setup Walkthrough */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Video color={colors.primary.DEFAULT} size={18} />
              <Text style={styles.sectionHeading}>Orientation & Setup Walkthrough</Text>
            </View>

            <View style={styles.introVideoBox}>
              <View style={styles.introVideoInfo}>
                <Text style={styles.introVideoTitle}>Software Installation & Interface Tour</Text>
                <Text style={styles.introVideoDesc}>
                  Essential workspace setup and tools orientation before starting session 1.
                </Text>
              </View>

              <View style={styles.introVideoActions}>
                <TouchableOpacity
                  style={styles.playVideoBtn}
                  onPress={() =>
                    handleOpenVideoUrl(
                      course.introVideoUrl || "https://www.youtube.com/watch?v=4U0ONHj3_hw"
                    )
                  }
                  activeOpacity={0.8}
                >
                  <PlayCircle color={colors.neutral.white} size={16} />
                  <Text style={styles.playVideoBtnText}>Watch Tutorial</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.markWatchedBtn, introWatched && styles.markWatchedBtnActive]}
                  onPress={handleToggleIntroWatched}
                  activeOpacity={0.8}
                >
                  {introWatched ? (
                    <CheckCircle color={colors.primary.DEFAULT} size={16} />
                  ) : (
                    <Circle color={colors.neutral.gray500} size={16} />
                  )}
                  <Text
                    style={[
                      styles.markWatchedBtnText,
                      introWatched && styles.markWatchedBtnTextActive,
                    ]}
                  >
                    {introWatched ? "Watched" : "Mark Watched"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Syllabus Sessions Checklist */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <BookOpen color={colors.secondary.DEFAULT} size={18} />
              <Text style={styles.sectionHeading}>Cohort Sessions Curriculum</Text>
            </View>

            {loading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
                <Text style={styles.loadingSubText}>Syncing session checklist...</Text>
              </View>
            ) : (
              defaultSessions.map((session, index) => {
                const numericSessionId = typeof session.id === "number" ? session.id : parseInt(String(session.id), 10) || (index + 1);
                const isCompleted = completedSessions.has(numericSessionId);

                return (
                  <View
                    key={session.id || index}
                    style={[styles.sessionRow, isCompleted && styles.sessionRowCompleted]}
                  >
                    {/* Checkbox Toggle */}
                    <TouchableOpacity
                      style={styles.checkboxTouch}
                      onPress={() => handleToggleSession(numericSessionId)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      {isCompleted ? (
                        <CheckCircle color={colors.primary.DEFAULT} size={22} />
                      ) : (
                        <Circle color={colors.neutral.gray500} size={22} />
                      )}
                    </TouchableOpacity>

                    {/* Session Title & Timestamp */}
                    <View style={styles.sessionInfoCol}>
                      <Text
                        style={[
                          styles.sessionTitleText,
                          isCompleted && styles.sessionTitleTextCompleted,
                        ]}
                      >
                        {session.label || session.title || `Session ${index + 1}`}
                      </Text>

                      <View style={styles.sessionMetaRow}>
                        <Calendar color={colors.neutral.gray500} size={12} />
                        <Text style={styles.sessionMetaText}>
                          {session.datetime ? formatDateTime(session.datetime) : `Week ${index + 1}`}
                        </Text>
                        {session.duration ? (
                          <Text style={styles.sessionDurationText}>
                            ({session.duration} mins)
                          </Text>
                        ) : null}
                      </View>
                    </View>

                    {/* Action Links: Join / Replay */}
                    <View style={styles.sessionActionsCol}>
                      {session.link ? (
                        <TouchableOpacity
                          style={styles.joinClassBtn}
                          onPress={() => handleJoinLiveSession(session.link)}
                          activeOpacity={0.8}
                        >
                          <Video color={colors.neutral.white} size={13} />
                          <Text style={styles.joinClassBtnText}>Join Class</Text>
                        </TouchableOpacity>
                      ) : null}

                      {session.recordingLink ? (
                        <TouchableOpacity
                          style={styles.replayBtn}
                          onPress={() => handleWatchReplay(session.recordingLink)}
                          activeOpacity={0.8}
                        >
                          <PlayCircle color="#7c3aed" size={13} />
                          <Text style={styles.replayBtnText}>Replay</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}
          </View>

          {/* Next-Tier Learning Path Recommendations */}
          {nextTierRecommendations.length > 0 && (
            <View style={styles.recommendationsCard}>
              <View style={styles.recHeaderRow}>
                <Sparkles color="#2563eb" size={18} />
                <Text style={styles.recHeaderTitle}>Recommended Next Pathway</Text>
              </View>
              <Text style={styles.recSubtitle}>
                Continue mastering production workflows after graduating this tier.
              </Text>

              {nextTierRecommendations.map((rec, idx) => (
                <View key={idx} style={styles.recCourseRow}>
                  <View style={styles.recTierBadge}>
                    <Text style={styles.recTierBadgeText}>{rec.level}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.recCourseTitle} numberOfLines={1}>
                      {rec.course?.title}
                    </Text>
                    <Text style={styles.recInstructorText}>
                      Instructor: {rec.course?.instructor || "Bravework Mentor"}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalScreen: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  navHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.secondary.DEFAULT,
  },
  navHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navHeaderTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: colors.secondary.dark,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  heroBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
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
  categoryBadgeText: {
    fontSize: 12,
    color: colors.neutral.gray200,
    fontWeight: "500",
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 8,
    lineHeight: 26,
  },
  heroDesc: {
    fontSize: 13,
    color: colors.neutral.gray200,
    lineHeight: 18,
    marginBottom: 14,
  },
  heroMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.15)",
    paddingTop: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaItemText: {
    fontSize: 12,
    color: colors.neutral.gray200,
  },
  progressCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 16,
  },
  progressHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressSectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  progressPercentText: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: colors.neutral.gray100,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 4,
  },
  progressSubText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 12,
  },
  certificateUnlockedBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fefce8",
    borderWidth: 1,
    borderColor: "#fef08a",
    borderRadius: 12,
    padding: 12,
    gap: 10,
    marginTop: 4,
  },
  certificateUnlockedTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#854d0e",
  },
  certificateUnlockedSub: {
    fontSize: 11,
    color: "#a16207",
    marginTop: 1,
  },
  downloadCertBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  downloadCertBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  certificateLockedBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.neutral.gray50,
    padding: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  certificateLockedText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    flex: 1,
  },
  sectionCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  introVideoBox: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  introVideoInfo: {
    marginBottom: 10,
  },
  introVideoTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 2,
  },
  introVideoDesc: {
    fontSize: 12,
    color: colors.neutral.gray500,
    lineHeight: 16,
  },
  introVideoActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  playVideoBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  playVideoBtnText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  markWatchedBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 6,
  },
  markWatchedBtnActive: {
    borderColor: "#a7f3d0",
    backgroundColor: "#ecfdf5",
  },
  markWatchedBtnText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    fontWeight: "600",
  },
  markWatchedBtnTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  loadingBox: {
    paddingVertical: 20,
    alignItems: "center",
    gap: 8,
  },
  loadingSubText: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray100,
    gap: 10,
  },
  sessionRowCompleted: {
    opacity: 0.85,
  },
  checkboxTouch: {
    padding: 2,
  },
  sessionInfoCol: {
    flex: 1,
  },
  sessionTitleText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  sessionTitleTextCompleted: {
    color: colors.primary.DEFAULT,
  },
  sessionMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sessionMetaText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  sessionDurationText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  sessionActionsCol: {
    gap: 6,
    alignItems: "flex-end",
  },
  joinClassBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    gap: 4,
  },
  joinClassBtnText: {
    color: colors.neutral.white,
    fontSize: 11,
    fontWeight: "bold",
  },
  replayBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f3ff",
    borderWidth: 1,
    borderColor: "#ddd6fe",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 4,
  },
  replayBtnText: {
    color: "#7c3aed",
    fontSize: 11,
    fontWeight: "bold",
  },
  recommendationsCard: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  recHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  recHeaderTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1e40af",
  },
  recSubtitle: {
    fontSize: 12,
    color: "#3b82f6",
    marginBottom: 12,
  },
  recCourseRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    padding: 10,
    borderRadius: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: "#dbeafe",
  },
  recTierBadge: {
    backgroundColor: "#1e40af",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  recTierBadgeText: {
    color: colors.neutral.white,
    fontSize: 11,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  recCourseTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  recInstructorText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
});
