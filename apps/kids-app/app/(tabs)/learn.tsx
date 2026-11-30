import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Linking,
  type ScrollViewInstance,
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
  Tv,
  Gamepad2,
  Clock,
  ShieldCheck,
  GraduationCap,
  ArrowRight,
  ExternalLink,
  Search,
  X,
  ArrowUp,
} from "lucide-react-native";
import {
  KidEpisode,
  KidLanguage,
  SUPPORTED_LANGUAGES,
  DEFAULT_EPISODES,
  resolveEpisodeMetadata,
  evaluateUnlockedBadges,
  ChildProfile,
  KidCourse,
  normalizeKidCourse,
  filterKidCourses,
} from "../../utils/kidsData";
import KidCourseDetailsModal from "../../components/KidCourseDetailsModal";
import { offlineStorage, CACHE_KEYS } from "../../utils/offlineStorage";
import {
  resolveBackToTopOffset,
  resolveAssistantBottomOffset,
} from "../../utils/floatingLayout";
import { useStickyFooterRegistry } from "../../components/StickyFooterContext";
import LessonQuizModal from "../../components/LessonQuizModal";
import { useAuth } from "../../context/auth";

type LearnSubTab = "episodes" | "courses";

export default function KidsLearnScreen() {
  const { apiClient } = useAuth();

  // Keep "Back to Top" stacked above the Ask AI pill wherever that pill sits.
  const { heights: stickyFooterHeights } = useStickyFooterRegistry();
  const stickyFooterHeight = stickyFooterHeights["learn"] ?? 0;
  const [activeTab, setActiveTab] = useState<LearnSubTab>("episodes");
  const [activeLanguage, setActiveLanguage] = useState<KidLanguage>("en");
  const [completedEpisodeIds, setCompletedEpisodeIds] = useState<string[]>(["ep-1"]);
  const [episodeScores, setEpisodeScores] = useState<Record<string, number>>({ "ep-1": 100 });
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(["badge-alphabet"]);

  // Courses state — straight from the database, no catalog fallback
  const [kidsCourses, setKidsCourses] = useState<KidCourse[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState<boolean>(true);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<KidCourse | null>(null);
  const [courseModalVisible, setCourseModalVisible] = useState<boolean>(false);
  const [courseSearchQuery, setCourseSearchQuery] = useState<string>("");

  // Back to top (kept above the floating Ask AI pill)
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  // Modal State
  const [selectedEpisode, setSelectedEpisode] = useState<KidEpisode | null>(null);
  const [quizModalVisible, setQuizModalVisible] = useState<boolean>(false);

  const fetchLiveKidsCourses = useCallback(async () => {
    setIsLoadingCourses(true);
    setCoursesError(null);
    try {
      const backendData = await apiClient.getCourses("kids");
      const rows = Array.isArray(backendData) ? backendData : [];
      // Only courses published for the kids audience belong in the Kids app: the
      // backend audience filter is not assumed, so adult rows are dropped here.
      const filtered = rows
        .filter((c: any) => Boolean(c?.isForKids ?? c?.is_for_kids))
        .map((c: any) => normalizeKidCourse(c));
      offlineStorage.setCachedData(CACHE_KEYS.KIDS_COURSES, filtered);
      setKidsCourses(filtered);
    } catch (err: any) {
      const cached = offlineStorage.getCachedData<KidCourse[]>(CACHE_KEYS.KIDS_COURSES, true);
      if (cached && Array.isArray(cached)) {
        setKidsCourses(cached);
      } else {
        setKidsCourses([]);
        setCoursesError(err?.message || "Could not load kids courses.");
      }
    } finally {
      setIsLoadingCourses(false);
    }
  }, [apiClient]);

  useEffect(() => {
    fetchLiveKidsCourses();
  }, [fetchLiveKidsCourses]);

  const visibleCourses = useMemo(
    () => filterKidCourses(kidsCourses, courseSearchQuery),
    [kidsCourses, courseSearchQuery]
  );

  const handleScroll = (event: any) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    if (scrollY > 320 && !showScrollTop) {
      setShowScrollTop(true);
    } else if (scrollY <= 320 && showScrollTop) {
      setShowScrollTop(false);
    }
  };

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleTabSwitch = (tab: LearnSubTab) => {
    setActiveTab(tab);
    setCourseSearchQuery("");
  };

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
    <View style={{ flex: 1 }}>
    <ScrollView
      ref={scrollViewRef}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      {/* Top Bridge Bar back to Academy */}
      <View style={styles.academyBridgeBar}>
        <Text style={styles.academyBridgeText}>Looking for adult &amp; career tracks?</Text>
        <TouchableOpacity
          style={styles.academyBridgeLink}
          onPress={() => Linking.openURL("https://braveworkstudio.com/academy/courses").catch(() => {})}
          activeOpacity={0.8}
        >
          <Text style={styles.academyBridgeLinkText}>Visit Academy</Text>
          <ArrowRight color={colors.neutral.white} size={11} />
        </TouchableOpacity>
      </View>

      {/* Segmented Tab Switcher */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === "episodes" && styles.segmentBtnActive]}
          onPress={() => handleTabSwitch("episodes")}
          activeOpacity={0.85}
        >
          <Tv color={activeTab === "episodes" ? colors.neutral.white : colors.neutral.gray600} size={16} />
          <Text style={[styles.segmentBtnText, activeTab === "episodes" && styles.segmentBtnTextActive]}>
            Animated Lessons
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === "courses" && styles.segmentBtnActiveCourses]}
          onPress={() => handleTabSwitch("courses")}
          activeOpacity={0.85}
        >
          <BookOpen color={activeTab === "courses" ? colors.neutral.white : colors.neutral.gray600} size={16} />
          <Text style={[styles.segmentBtnText, activeTab === "courses" && styles.segmentBtnTextActive]}>
            Kids Courses ({kidsCourses.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === "episodes" ? (
        <>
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
        </>
      ) : (
        /* Kids Courses Tab */
        <View style={styles.coursesSection}>
          <View style={styles.coursesHeader}>
            <View style={styles.coursesHeaderBadge}>
              <Sparkles color="#DB2777" size={14} />
              <Text style={styles.coursesHeaderBadgeText}>Young Creators (Ages 7–16)</Text>
            </View>
            <Text style={styles.coursesTitle}>Creative Tech &amp; 3D Courses</Text>
            <Text style={styles.coursesSubtitle}>
              Hands-on digital training designed specifically for kids and teens. Build 3D models, code arcade games, and create digital art.
            </Text>
          </View>

          {/* Search — same behaviour as the Workspace academy search */}
          <View style={styles.searchBox}>
            <Search color={colors.neutral.gray500} size={16} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search courses, skills, tools..."
              placeholderTextColor={colors.neutral.gray500}
              value={courseSearchQuery}
              onChangeText={setCourseSearchQuery}
              returnKeyType="search"
              accessibilityLabel="Search kids courses"
            />
            {courseSearchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setCourseSearchQuery("")}
                style={styles.searchClearBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Clear search"
              >
                <X color={colors.neutral.gray500} size={15} />
              </TouchableOpacity>
            )}
          </View>

          {kidsCourses.length > 0 && (
            <Text style={styles.resultsCountText}>
              {courseSearchQuery.trim()
                ? `Showing ${visibleCourses.length} of ${kidsCourses.length} courses`
                : `${kidsCourses.length} course${kidsCourses.length === 1 ? "" : "s"} available`}
            </Text>
          )}

          {isLoadingCourses ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#DB2777" />
            </View>
          ) : kidsCourses.length === 0 ? (
            <View style={styles.coursesEmpty}>
              <BookOpen color="#DB2777" size={32} />
              <Text style={styles.coursesEmptyTitle}>No kids courses published yet</Text>
              <Text style={styles.coursesEmptyText}>
                {coursesError
                  ? "We could not reach the academy right now."
                  : "Courses appear here as soon as they are published to the database for the kids audience."}
              </Text>
              <TouchableOpacity style={styles.coursesEmptyBtn} onPress={fetchLiveKidsCourses} activeOpacity={0.85}>
                <Text style={styles.coursesEmptyBtnText}>Reload</Text>
              </TouchableOpacity>
            </View>
          ) : visibleCourses.length === 0 ? (
            <View style={styles.coursesEmpty}>
              <Search color="#DB2777" size={32} />
              <Text style={styles.coursesEmptyTitle}>No courses match your search</Text>
              <Text style={styles.coursesEmptyText}>
                Try a different keyword, or clear the search to see every kids course again.
              </Text>
              <TouchableOpacity
                style={styles.coursesEmptyBtn}
                onPress={() => setCourseSearchQuery("")}
                activeOpacity={0.85}
              >
                <Text style={styles.coursesEmptyBtnText}>Clear search</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.coursesGrid}>
              {visibleCourses.map((course) => (
                <View key={course.id} style={styles.courseCard}>
                  <View style={styles.courseCardHeader}>
                    <View style={styles.courseCategoryBadge}>
                      <Text style={styles.courseCategoryText}>{course.category}</Text>
                    </View>
                    <View style={styles.ageBadge}>
                      <Text style={styles.ageBadgeText}>{course.ageGroup}</Text>
                    </View>
                  </View>

                  <Text style={styles.courseTitle}>{course.title}</Text>
                  <Text style={styles.courseDesc}>{course.description}</Text>

                  {/* Skills Pills */}
                  <View style={styles.skillsRow}>
                    {course.skills.slice(0, 3).map((sk) => (
                      <View key={sk} style={styles.skillPill}>
                        <Text style={styles.skillPillText}>{sk}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Footer Meta */}
                  <View style={styles.courseCardFooter}>
                    <View>
                      <Text style={styles.courseDuration}>
                        <Clock size={11} color={colors.neutral.gray500} /> {course.duration}
                      </Text>
                      <Text style={styles.coursePrice}>{course.price}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.courseCtaBtn}
                      onPress={() => {
                        setSelectedCourse(course);
                        setCourseModalVisible(true);
                      }}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.courseCtaBtnText}>View Details</Text>
                      <ChevronRight size={12} color={colors.neutral.white} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Parent Assurance Card */}
          <View style={styles.parentAssuranceCard}>
            <View style={styles.parentAssuranceIcon}>
              <ShieldCheck color="#2563EB" size={24} />
            </View>
            <Text style={styles.parentAssuranceTitle}>Parent Dashboard &amp; Milestone Tracking</Text>
            <Text style={styles.parentAssuranceSubtitle}>
              Parents can track attendance, view project badges earned, and verify completed certificates inside the Parents Tab.
            </Text>
          </View>
        </View>
      )}

      {/* In-app course details (database-driven) */}
      <KidCourseDetailsModal
        visible={courseModalVisible}
        course={selectedCourse}
        onClose={() => {
          setCourseModalVisible(false);
          setSelectedCourse(null);
        }}
      />

      {/* Lesson & Quiz Modal */}
      <LessonQuizModal
        visible={quizModalVisible}
        episode={selectedEpisode}
        currentLanguage={activeLanguage}
        onClose={() => {
          setQuizModalVisible(false);
          setSelectedEpisode(null);
        }}
        onQuizCompleted={handleQuizCompleted}
      />
    </ScrollView>

    {/* Floating "Back to Top" — sits above the Ask AI pill, never under it */}
    {showScrollTop && (
      <TouchableOpacity
        style={[styles.floatingTopBtn, { bottom: resolveBackToTopOffset(0, stickyFooterHeight) }]}
        onPress={scrollToTop}
        activeOpacity={0.85}
        accessibilityLabel="Back to top"
      >
        <ArrowUp color={colors.neutral.white} size={16} />
        <Text style={styles.floatingTopBtnText}>Back to Top</Text>
      </TouchableOpacity>
    )}
    </View>
  );
}

const styles = StyleSheet.create({
  coursesEmpty: {
    alignItems: "center",
    gap: 8,
    padding: 24,
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
  },
  coursesEmptyTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
    textAlign: "center",
  },
  coursesEmptyText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.neutral.gray500,
    textAlign: "center",
  },
  coursesEmptyBtn: {
    marginTop: 4,
    backgroundColor: "#DB2777",
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  coursesEmptyBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  container: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  academyBridgeBar: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  academyBridgeText: {
    fontSize: 11,
    color: colors.neutral.gray300,
    fontWeight: "500",
  },
  academyBridgeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#3B82F6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  academyBridgeLinkText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 4,
    marginBottom: 18,
    borderWidth: 1.5,
    borderColor: colors.kids.pinkLight,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  segmentBtnActive: {
    backgroundColor: colors.kids.secondary,
  },
  segmentBtnActiveCourses: {
    backgroundColor: colors.kids.accent,
  },
  segmentBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray600,
  },
  segmentBtnTextActive: {
    color: colors.neutral.white,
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
  /* Kids Courses Styles */
  coursesSection: {
    marginTop: 4,
  },
  coursesHeader: {
    marginBottom: 16,
  },
  coursesHeaderBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FCE7F3",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  coursesHeaderBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#DB2777",
  },
  coursesTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  coursesSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 18,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.neutral.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.kids.pinkLight,
    paddingHorizontal: 12,
    paddingVertical: 2,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  searchClearBtn: {
    padding: 4,
  },
  resultsCountText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray500,
    marginBottom: 12,
  },
  floatingTopBtn: {
    position: "absolute",
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.kids.accent,
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 18,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  floatingTopBtnText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: "center",
  },
  coursesGrid: {
    gap: 14,
  },
  courseCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  courseCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  courseCategoryBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  courseCategoryText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#2563EB",
    textTransform: "uppercase",
  },
  ageBadge: {
    backgroundColor: "#FCE7F3",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ageBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#DB2777",
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  courseDesc: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 16,
    marginBottom: 10,
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  skillPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  skillPillText: {
    fontSize: 10,
    color: colors.neutral.gray700,
    fontWeight: "600",
  },
  courseCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
  },
  courseDuration: {
    fontSize: 10,
    color: colors.neutral.gray500,
    marginBottom: 2,
  },
  coursePrice: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  courseCtaBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#DB2777",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  courseCtaBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  parentAssuranceCard: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#BFDBFE",
    borderRadius: 18,
    padding: 16,
    marginTop: 18,
    alignItems: "center",
    textAlign: "center",
  },
  parentAssuranceIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.neutral.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  parentAssuranceTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E3A8A",
    marginBottom: 4,
    textAlign: "center",
  },
  parentAssuranceSubtitle: {
    fontSize: 11,
    color: "#3B82F6",
    lineHeight: 16,
    textAlign: "center",
  },
});
