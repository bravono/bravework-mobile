import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Share,
  Linking,
  Modal,
  type ScrollViewInstance,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  normalizeAlumniProject,
  type AlumniProjectRow,
} from "@bravework/api-client";
import { useAuth } from "../../context/auth";
import { useRouter } from "expo-router";
import {
  ACADEMY_LEARNING_FORMATS,
  AcademyCourseDefinition,
  AcademyBundleDefinition,
  AcademyIconName,
  normalizeBackendCourse,
  composeBundlesFromCourses,
  filterAcademyCourses,
  filterAcademyBundles,
} from "../../utils/academyData";
import { AcademyWizardModal } from "../../components/academy/AcademyWizardModal";
import CourseClassroomModal from "../../components/academy/CourseClassroomModal";
import PaymentCheckoutModal, { PaymentRequest } from "../../components/payment/PaymentCheckoutModal";
import BundleDetailsModal from "../../components/academy/BundleDetailsModal";
import CourseDetailsModal from "../../components/academy/CourseDetailsModal";
import UserStatusBar from "../../components/common/UserStatusBar";
import OfflineBanner from "../../components/common/OfflineBanner";
import { offlineStorage, CACHE_KEYS } from "../../utils/offlineStorage";
import { resolveBackToTopOffset } from "../../utils/floatingLayout";
import { useStickyFooterReporter } from "../../utils/useStickyFooterHeight";
import {
  shareCourse,
  shareBundle,
  paginateItems,
  setNativeShareHandler,
} from "../../utils/shareUtils";

// Register React Native native share sheet handler
setNativeShareHandler(Share.share);

import {
  GraduationCap,
  Sparkles,
  Gamepad2,
  Tv,
  Bot,
  Layers,
  Code,
  BookOpen,
  User,
  Clock,
  Search,
  CheckCircle2,
  Zap,
  Tag,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Award,
  Star,
  Users,
  Check,
  X,
  RotateCcw,
  SlidersHorizontal,
  ArrowUp,
  Share2,
  Briefcase,
} from "lucide-react-native";

const BUNDLES_PER_PAGE = 4;
const COURSES_PER_BUNDLE_PREVIEW = 3;

type AcademyTab = "courses" | "bundles" | "enrolled";

const getAcademyIcon = (name: AcademyIconName) => {
  switch (name) {
    case "Sparkles":
      return Sparkles;
    case "GraduationCap":
      return GraduationCap;
    case "Gamepad2":
      return Gamepad2;
    case "Tv":
      return Tv;
    case "Bot":
      return Bot;
    case "Layers":
      return Layers;
    case "Code":
      return Code;
    case "BookOpen":
      return BookOpen;
    default:
      return GraduationCap;
  }
};

export default function LearnScreen() {
  const { user, apiClient, pendingAction, clearPendingAction, promptAuthWithIntent } = useAuth();
  const router = useRouter();

  // Publish the sticky footer's height so the Ask AI pill floats above it.
  const reportFooterHeight = useStickyFooterReporter();

  // Navigation segment
  const [activeTab, setActiveTab] = useState<AcademyTab>("courses");
  // Courses search and filter state
  const [courseSearchQuery, setCourseSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedLevel, setSelectedLevel] = useState<string>("All");

  // Bundles search, filter, and pagination state
  const [bundleSearchQuery, setBundleSearchQuery] = useState<string>("");
  const [bundleSelectedCategory, setBundleSelectedCategory] = useState<string>("All");
  const [bundleCurrentPage, setBundleCurrentPage] = useState<number>(1);
  const [expandedBundleCourses, setExpandedBundleCourses] = useState<Record<string, boolean>>({});
  const [selectedDetailsBundle, setSelectedDetailsBundle] = useState<AcademyBundleDefinition | null>(null);
  const [bundleDetailsVisible, setBundleDetailsVisible] = useState<boolean>(false);

  // Course catalog & composed bundles, loaded from the database (adult audience only).
  // Nothing is hardcoded: if the API returns no courses the screen says so.
  const [coursesCatalog, setCoursesCatalog] = useState<AcademyCourseDefinition[]>([]);
  const [composedBundles, setComposedBundles] = useState<AcademyBundleDefinition[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(true);
  const [catalogLoaded, setCatalogLoaded] = useState<boolean>(false);

  // Featured student work & alumni, loaded from the database
  const [alumniShowcase, setAlumniShowcase] = useState<AlumniProjectRow[]>([]);
  const [isLoadingAlumni, setIsLoadingAlumni] = useState<boolean>(true);
  const [selectedAlumni, setSelectedAlumni] = useState<AlumniProjectRow | null>(null);

  // Expandable syllabus state
  const [expandedSyllabus, setExpandedSyllabus] = useState<Record<string, boolean>>({});

  // Wizard Modal State
  const [wizardVisible, setWizardVisible] = useState<boolean>(false);
  const [wizardInitialCourseId, setWizardInitialCourseId] = useState<string | null>(null);
  const [wizardInitialTrackId, setWizardInitialTrackId] = useState<string | null>(null);
  const [wizardInitialFormatId, setWizardInitialFormatId] = useState<string | null>(null);

  // User Enrolled Courses / LMS State
  const [userCourses, setUserCourses] = useState<any[]>([]);
  const [selectedClassroomCourse, setSelectedClassroomCourse] = useState<any | null>(null);
  const [activePaymentRequest, setActivePaymentRequest] = useState<PaymentRequest | null>(null);
  const [isLoadingCourses, setIsLoadingCourses] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Resume pending course enrollment / application after login
  useEffect(() => {
    if (user && (pendingAction?.type === "enroll_course" || pendingAction?.type === "academy_application")) {
      const { courseId, trackId, formatId } = pendingAction.payload || {};
      if (trackId) setWizardInitialTrackId(trackId);
      if (courseId) setWizardInitialCourseId(courseId);
      if (formatId) setWizardInitialFormatId(formatId);
      setWizardVisible(true);
      clearPendingAction();
    }
  }, [user, pendingAction]);

  const [isOffline, setIsOffline] = useState(false);

  // In-app course details sheet (no navigation away from the app)
  const [selectedCourseDetails, setSelectedCourseDetails] = useState<AcademyCourseDefinition | null>(null);
  const [courseDetailsVisible, setCourseDetailsVisible] = useState<boolean>(false);

  // Fetch live course catalog and compose backend bundles (/api/courses?audience=adult)
  const applyCatalog = useCallback((rows: any[]) => {
    const normalized = rows
      .map((raw: any) => normalizeBackendCourse(raw))
      .filter((c) => !c.isForKids);
    setCoursesCatalog(normalized);
    setComposedBundles(composeBundlesFromCourses(normalized, rows));
  }, []);

  const fetchCatalogCourses = useCallback(async () => {
    setIsLoadingCatalog(true);
    try {
      const backendCourses = await apiClient.getCourses("adult");
      const rows = Array.isArray(backendCourses) ? backendCourses : [];
      offlineStorage.setCachedData(CACHE_KEYS.ACADEMY_COURSES, rows);
      applyCatalog(rows);
      setIsOffline(false);
    } catch (err: any) {
      console.warn("[LearnScreen] Could not fetch live courses from backend:", err.message);
      const cached = offlineStorage.getCachedData<any[]>(CACHE_KEYS.ACADEMY_COURSES, true);
      if (cached && Array.isArray(cached)) {
        applyCatalog(cached);
        setIsOffline(true);
      }
    } finally {
      setIsLoadingCatalog(false);
      setCatalogLoaded(true);
    }
  }, [apiClient, applyCatalog]);

  // Featured student work & alumni (published in the admin dashboard)
  const fetchAlumni = useCallback(async () => {
    setIsLoadingAlumni(true);
    try {
      const rows = await apiClient.getAcademyAlumni();
      const normalized = (Array.isArray(rows) ? rows : []).map(normalizeAlumniProject);
      offlineStorage.setCachedData(CACHE_KEYS.ACADEMY_ALUMNI, normalized);
      setAlumniShowcase(normalized);
    } catch (err: any) {
      console.warn("[LearnScreen] Could not fetch alumni showcase:", err.message);
      const cached = offlineStorage.getCachedData<AlumniProjectRow[]>(CACHE_KEYS.ACADEMY_ALUMNI, true);
      if (cached && Array.isArray(cached)) setAlumniShowcase(cached);
    } finally {
      setIsLoadingAlumni(false);
    }
  }, [apiClient]);

  // Fetch enrolled courses for authenticated user
  const fetchUserCourses = useCallback(async () => {
    if (!user) {
      setUserCourses([]);
      return;
    }
    setIsLoadingCourses(true);
    try {
      const courses = await apiClient.getUserCourses();
      if (Array.isArray(courses)) {
        offlineStorage.setCachedData(CACHE_KEYS.USER_COURSES, courses);
        setUserCourses(courses);
      }
    } catch (err: any) {
      console.warn("[LearnScreen] Could not fetch enrolled user courses:", err.message);
      const cached = offlineStorage.getCachedData<any[]>(CACHE_KEYS.USER_COURSES, true);
      if (cached && Array.isArray(cached)) {
        setUserCourses(cached);
        setIsOffline(true);
      }
    } finally {
      setIsLoadingCourses(false);
    }
  }, [user, apiClient]);

  useEffect(() => {
    fetchCatalogCourses();
    fetchUserCourses();
    fetchAlumni();
  }, [fetchCatalogCourses, fetchUserCourses, fetchAlumni]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchCatalogCourses(), fetchUserCourses(), fetchAlumni()]);
    setRefreshing(false);
  };

  const toggleExpandSyllabus = (courseId: string) => {
    setExpandedSyllabus((prev) => ({
      ...prev,
      [courseId]: !prev[courseId],
    }));
  };

  const handleOpenWizard = (courseId?: string, trackId?: string, formatId?: string) => {
    setWizardInitialCourseId(courseId || null);
    setWizardInitialTrackId(trackId || null);
    setWizardInitialFormatId(formatId || null);
    setWizardVisible(true);
  };

  // Categories & Levels filter lists
  const categories = ["All", ...Array.from(new Set(coursesCatalog.map((c) => c.category)))];
  const levels = ["All Levels", "Beginner", "Intermediate", "Advance"];
  const bundleCategories = [
    "All",
    "Game Dev",
    "UI/UX",
    "AI & Agentic",
    "Web Dev",
    "3D Animation",
    "Fundamentals",
  ];

  const filteredCourses = filterAcademyCourses(
    coursesCatalog,
    courseSearchQuery,
    selectedCategory,
    selectedLevel === "All Levels" ? "All" : selectedLevel,
    "adult"
  );

  const filteredBundles = filterAcademyBundles(
    composedBundles,
    bundleSearchQuery,
    bundleSelectedCategory
  );

  const isKidsSearch = Boolean(
    courseSearchQuery &&
      ["kid", "kids", "child", "children", "teen", "teens"].some((k) =>
        courseSearchQuery.toLowerCase().includes(k)
      )
  );

  const bundlePagination = paginateItems(
    filteredBundles,
    bundleCurrentPage,
    BUNDLES_PER_PAGE
  );
  const paginatedBundles = bundlePagination.paginatedItems;

  const toggleBundleCoursesExpanded = (bundleId: string) => {
    setExpandedBundleCourses((prev) => ({
      ...prev,
      [bundleId]: !prev[bundleId],
    }));
  };

  const hasActiveCourseFilters =
    courseSearchQuery.trim().length > 0 ||
    selectedCategory !== "All" ||
    selectedLevel !== "All";

  const hasActiveBundleFilters =
    bundleSearchQuery.trim().length > 0 || bundleSelectedCategory !== "All";

  const handleResetCourseFilters = () => {
    setCourseSearchQuery("");
    setSelectedCategory("All");
    setSelectedLevel("All");
  };

  const handleResetBundleFilters = () => {
    setBundleSearchQuery("");
    setBundleSelectedCategory("All");
    setBundleCurrentPage(1);
  };

  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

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

  const handleTabChange = (tab: AcademyTab) => {
    setActiveTab(tab);
  };

  return (
    <View style={styles.screenWrapper}>
      <UserStatusBar user={user} />
      <OfflineBanner
        isOffline={isOffline}
        onRetry={() => {
          fetchCatalogCourses();
          fetchUserCourses();
        }}
      />
      <ScrollView
        ref={scrollViewRef}
        style={styles.container}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary.DEFAULT]}
          />
        }
      >
        {/* Child 0: Compact hero — kept short so the first course is on screen
            without scrolling */}
        <View>
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <Text style={styles.heroTitle}>
              Master High-Demand <Text style={{ color: colors.primary.light }}>Creative &amp; Tech</Text> Skills
            </Text>
            <Text style={styles.heroSubtitle}>
              Learn 3D animation, Unreal Engine 5, VFX simulation, and full-stack software from industry creators with hands-on mentor feedback.
            </Text>

            <TouchableOpacity
              style={styles.heroCtaBtn}
              onPress={() => handleOpenWizard()}
              activeOpacity={0.85}
            >
              <Zap color={colors.neutral.white} size={16} />
              <Text style={styles.heroCtaBtnText}>Apply for Next Cohort</Text>
              <ChevronRight color={colors.neutral.white} size={16} />
            </TouchableOpacity>
          </View>

          {/* Active Enrolled Courses Quick Tracker (if authenticated and has courses) */}
          {user && userCourses.length > 0 && activeTab !== "enrolled" && (
            <View style={styles.enrolledBannerSection}>
              <View style={styles.sectionHeaderRow}>
                <Zap color={colors.primary.DEFAULT} size={18} />
                <Text style={styles.sectionTitle}>Continue Learning</Text>
              </View>
              <View style={styles.quickEnrolledCard}>
                <View style={styles.quickEnrolledTop}>
                  <Text style={styles.quickCourseTitle} numberOfLines={1}>
                    {userCourses[0].title || "Enrolled Course"}
                  </Text>
                  <Text style={styles.quickProgressText}>
                    {userCourses[0].progress || 35}% Complete
                  </Text>
                </View>
                <View style={styles.quickProgressBarBg}>
                  <View
                    style={[
                      styles.quickProgressBarFill,
                      { width: `${userCourses[0].progress || 35}%` },
                    ]}
                  />
                </View>
                <TouchableOpacity
                  style={styles.quickResumeBtn}
                  onPress={() => setSelectedClassroomCourse(userCourses[0])}
                >
                  <Text style={styles.quickResumeBtnText}>Resume Last Lesson</Text>
                  <ChevronRight color={colors.primary.DEFAULT} size={14} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Child 1: STICKY CONTROLS (Segment Switcher + Search Bar + Category Pills + Level Pills + Results Bar) */}
        <View style={styles.stickyControlsWrapper}>
          {/* 3-Way Segment Switcher */}
          <View style={styles.segmentContainer}>
            <TouchableOpacity
              style={[styles.segmentBtn, activeTab === "courses" && styles.segmentBtnActive]}
              onPress={() => handleTabChange("courses")}
            >
              <BookOpen
                color={activeTab === "courses" ? colors.secondary.DEFAULT : colors.neutral.gray500}
                size={14}
              />
              <Text style={[styles.segmentText, activeTab === "courses" && styles.segmentTextActive]}>
                Courses ({coursesCatalog.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.segmentBtn, activeTab === "bundles" && styles.segmentBtnActive]}
              onPress={() => handleTabChange("bundles")}
            >
              <Layers
                color={activeTab === "bundles" ? colors.secondary.DEFAULT : colors.neutral.gray500}
                size={14}
              />
              <Text style={[styles.segmentText, activeTab === "bundles" && styles.segmentTextActive]}>
                Bundles ({composedBundles.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.segmentBtn, activeTab === "enrolled" && styles.segmentBtnActive]}
              onPress={() => handleTabChange("enrolled")}
            >
              <Zap
                color={activeTab === "enrolled" ? colors.secondary.DEFAULT : colors.neutral.gray500}
                size={14}
              />
              <Text style={[styles.segmentText, activeTab === "enrolled" && styles.segmentTextActive]}>
                My Classes {userCourses.length > 0 ? `(${userCourses.length})` : ""}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sticky Filters for Courses Tab */}
          {activeTab === "courses" && (
            <View style={styles.stickyFilterSection}>
              {/* Search Bar with Clear Button */}
              <View style={styles.searchBox}>
                <Search color={colors.neutral.gray500} size={16} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search 31+ courses, instructors, tools..."
                  placeholderTextColor={colors.neutral.gray500}
                  value={courseSearchQuery}
                  onChangeText={setCourseSearchQuery}
                />
                {courseSearchQuery.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setCourseSearchQuery("")}
                    style={styles.searchClearBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <X color={colors.neutral.gray500} size={15} />
                  </TouchableOpacity>
                )}
              </View>

              {isKidsSearch && (
                <View style={styles.kidsSearchNotice}>
                  <Text style={styles.kidsSearchNoticeText}>
                    Looking for youth programs? All courses for young learners are curated in the Kids Hub.
                  </Text>
                  <TouchableOpacity
                    style={styles.kidsSearchNoticeBtn}
                    onPress={() => Linking.openURL("https://braveworkstudio.com/kids/courses").catch(() => {})}
                  >
                    <Text style={styles.kidsSearchNoticeBtnText}>View Kids Courses &rarr;</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Category Filter Pills */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
              >
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.catPill, isSelected && styles.catPillActive]}
                      onPress={() => setSelectedCategory(cat)}
                    >
                      <Text style={[styles.catPillText, isSelected && styles.catPillTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                <TouchableOpacity
                  style={[styles.catPill, styles.catPillKids]}
                  onPress={() => Linking.openURL("https://braveworkstudio.com/kids/courses").catch(() => {})}
                >
                  <Text style={[styles.catPillText, styles.catPillKidsText]}>
                    Kids Hub ↗
                  </Text>
                </TouchableOpacity>
              </ScrollView>

              {/* Level Filter Pills */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.levelScroll}
              >
                {levels.map((lvl) => {
                  const isSelected = selectedLevel === lvl;
                  return (
                    <TouchableOpacity
                      key={lvl}
                      style={[styles.levelPill, isSelected && styles.levelPillActive]}
                      onPress={() => setSelectedLevel(lvl)}
                    >
                      <Text style={[styles.levelPillText, isSelected && styles.levelPillTextActive]}>
                        {lvl}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Results Count & Reset Status Bar */}
              <View style={styles.resultsBar}>
                <Text style={styles.resultsCountText}>
                  Showing <Text style={styles.resultsCountHighlight}>{filteredCourses.length}</Text> of{" "}
                  {coursesCatalog.length} courses
                </Text>
                {hasActiveCourseFilters && (
                  <TouchableOpacity
                    style={styles.clearFiltersBtn}
                    onPress={handleResetCourseFilters}
                  >
                    <RotateCcw color={colors.secondary.DEFAULT} size={12} />
                    <Text style={styles.clearFiltersText}>Reset Filters</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Sticky Filters for Bundles Tab */}
          {activeTab === "bundles" && (
            <View style={styles.stickyFilterSection}>
              {/* Bundles Search Bar with Clear Button */}
              <View style={styles.searchBox}>
                <Search color={colors.neutral.gray500} size={16} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search 8 bundles, tracks, career outcomes..."
                  placeholderTextColor={colors.neutral.gray500}
                  value={bundleSearchQuery}
                  onChangeText={(text) => {
                    setBundleSearchQuery(text);
                    setBundleCurrentPage(1);
                  }}
                />
                {bundleSearchQuery.length > 0 && (
                  <TouchableOpacity
                    onPress={() => {
                      setBundleSearchQuery("");
                      setBundleCurrentPage(1);
                    }}
                    style={styles.searchClearBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <X color={colors.neutral.gray500} size={15} />
                  </TouchableOpacity>
                )}
              </View>

              {/* Bundle Category Filter Pills */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
              >
                {bundleCategories.map((cat) => {
                  const isSelected = bundleSelectedCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.catPill, isSelected && styles.catPillActive]}
                      onPress={() => {
                        setBundleSelectedCategory(cat);
                        setBundleCurrentPage(1);
                      }}
                    >
                      <Text style={[styles.catPillText, isSelected && styles.catPillTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Results Count & Reset Status Bar */}
              <View style={styles.resultsBar}>
                <Text style={styles.resultsCountText}>
                  Showing <Text style={styles.resultsCountHighlight}>{filteredBundles.length}</Text> of{" "}
                  {composedBundles.length} bundles
                </Text>
                {hasActiveBundleFilters && (
                  <TouchableOpacity
                    style={styles.clearFiltersBtn}
                    onPress={handleResetBundleFilters}
                  >
                    <RotateCcw color={colors.secondary.DEFAULT} size={12} />
                    <Text style={styles.clearFiltersText}>Reset Filters</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </View>

        {/* Child 3: Featured Student Work & Alumni — now below the courses so the
            catalogue is what a visitor sees first. Read from the database. */}
        <View style={styles.showcaseSection}>
          <View style={styles.sectionHeaderRow}>
            <Award color={colors.primary.DEFAULT} size={18} />
            <Text style={styles.sectionTitle}>Featured Student Work &amp; Alumni</Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            Real production deliverables created by Bravework Academy students.
          </Text>

          {isLoadingAlumni ? (
            <ActivityIndicator color={colors.primary.DEFAULT} style={{ marginVertical: 20 }} />
          ) : alumniShowcase.length === 0 ? (
            <View style={styles.showcaseEmpty}>
              <Text style={styles.showcaseEmptyText}>
                No student projects have been published yet. Alumni work appears here as soon as it is
                featured from the admin dashboard.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.alumniScrollContent}
            >
              {alumniShowcase.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.alumniCard}
                  activeOpacity={0.9}
                  onPress={() => setSelectedAlumni(item)}
                >
                  <View style={styles.alumniBadgeRow}>
                    <Text style={styles.alumniCourseText} numberOfLines={1}>
                      {item.courseName || "Academy Project"}
                    </Text>
                    {item.year ? <Text style={styles.alumniYearText}>{item.year}</Text> : null}
                  </View>
                  <Text style={styles.alumniTitle}>{item.projectTitle}</Text>
                  <Text style={styles.alumniStudent}>Creator: {item.studentName}</Text>
                  {item.description ? (
                    <Text style={styles.alumniDesc} numberOfLines={3}>
                      {item.description}
                    </Text>
                  ) : null}

                  {item.tools.length > 0 && (
                    <View style={styles.alumniToolsRow}>
                      {item.tools.slice(0, 4).map((tool, tIdx) => (
                        <View key={tIdx} style={styles.toolBadge}>
                          <Text style={styles.toolBadgeText}>{tool}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {item.achievement ? (
                    <View style={styles.alumniAchievementBox}>
                      <Star color="#eab308" size={13} />
                      <Text style={styles.alumniAchievementText} numberOfLines={2}>
                        {item.achievement}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.alumniViewBtn}>
                    <Text style={styles.alumniViewBtnText}>View work</Text>
                    <ChevronRight color={colors.primary.DEFAULT} size={13} />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Child 2: Content Cards List */}
        <View style={styles.tabBody}>
          {/* 1. COURSES TAB CARDS */}
          {activeTab === "courses" && (
            <>
              {isLoadingCatalog && !catalogLoaded ? (
                <View style={styles.catalogLoadingBox}>
                  <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
                  <Text style={styles.catalogLoadingText}>Loading courses from the Academy database…</Text>
                </View>
              ) : coursesCatalog.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <BookOpen color={colors.neutral.gray500} size={40} />
                  <Text style={styles.emptyStateTitle}>No Courses Published Yet</Text>
                  <Text style={styles.emptyStateSub}>
                    The Academy catalogue is loaded live from the Bravework database and it is currently empty.
                    Courses appear here as soon as they are published in the admin dashboard.
                  </Text>
                  <TouchableOpacity style={styles.emptyResetBtn} onPress={fetchCatalogCourses}>
                    <RotateCcw color={colors.neutral.white} size={14} />
                    <Text style={styles.emptyResetBtnText}>Reload Catalogue</Text>
                  </TouchableOpacity>
                </View>
              ) : filteredCourses.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <Search color={colors.neutral.gray500} size={40} />
                  <Text style={styles.emptyStateTitle}>No Courses Found</Text>
                  <Text style={styles.emptyStateSub}>
                    No masterclasses match your current search and filter criteria. Try searching with a different keyword or reset your filters.
                  </Text>
                  <TouchableOpacity
                    style={styles.emptyResetBtn}
                    onPress={handleResetCourseFilters}
                  >
                    <RotateCcw color={colors.neutral.white} size={14} />
                    <Text style={styles.emptyResetBtnText}>Clear All Filters</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                filteredCourses.map((course) => {
                  const isExpanded = !!expandedSyllabus[course.id];
                  const IconComponent = getAcademyIcon(course.iconName);

                  return (
                    <View key={course.id} style={styles.courseCard}>
                      {/* Header Row */}
                      <View style={styles.courseTopRow}>
                        <View style={styles.courseHeaderLeft}>
                          <View style={styles.courseIconWrapper}>
                            <IconComponent color={colors.primary.DEFAULT} size={20} />
                          </View>
                          <View>
                            <Text style={styles.courseCategoryText}>{course.category}</Text>
                            <Text style={styles.courseLevelBadge}>{course.level}</Text>
                          </View>
                        </View>

                        <View style={styles.courseHeaderRightActions}>
                          <TouchableOpacity
                            style={styles.courseTopShareBtn}
                            onPress={() => shareCourse(course)}
                            accessibilityLabel={`Share ${course.title}`}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <Share2 color={colors.neutral.gray600} size={15} />
                          </TouchableOpacity>
                          <View style={styles.ratingBadge}>
                            <Star color="#eab308" size={12} fill="#eab308" />
                            <Text style={styles.ratingText}>{course.rating}</Text>
                            <Text style={styles.studentCountText}>({course.enrolledCount} students)</Text>
                          </View>
                        </View>
                      </View>

                      <Text style={styles.courseTitleText}>{course.title}</Text>
                      <Text style={styles.courseTaglineText}>{course.tagline}</Text>
                      <Text style={styles.courseDescText}>{course.description}</Text>

                      {/* Instructor & Duration Meta */}
                      <View style={styles.metaRow}>
                        <View style={styles.metaCol}>
                          <User color={colors.neutral.gray500} size={14} />
                          <Text style={styles.metaText}>{course.instructor}</Text>
                        </View>
                        <View style={styles.metaCol}>
                          <Clock color={colors.neutral.gray500} size={14} />
                          <Text style={styles.metaText}>
                            {course.duration} ({course.totalHours})
                          </Text>
                        </View>
                      </View>

                      {/* Software Tags */}
                      <View style={styles.softwareTagsRow}>
                        {course.software.map((sw, sIdx) => (
                          <View key={sIdx} style={styles.softwareTag}>
                            <Text style={styles.softwareTagText}>{sw}</Text>
                          </View>
                        ))}
                      </View>

                      {/* Skills Learned / Deliverables */}
                      <View style={styles.deliverablesBox}>
                        <Text style={styles.deliverablesLabel}>What You Will Master:</Text>
                        <View style={styles.skillsGrid}>
                          {course.skillsLearned.map((skill, skIdx) => (
                            <View key={skIdx} style={styles.skillItem}>
                              <Check color={colors.primary.DEFAULT} size={13} />
                              <Text style={styles.skillItemText}>{skill}</Text>
                            </View>
                          ))}
                        </View>
                      </View>

                      {/* Expandable Syllabus Toggle */}
                      {course.syllabusModules && course.syllabusModules.length > 0 && (
                        <View style={styles.syllabusSection}>
                          <TouchableOpacity
                            style={styles.syllabusToggleHeader}
                            onPress={() => toggleExpandSyllabus(course.id)}
                            activeOpacity={0.7}
                          >
                            <View style={styles.syllabusToggleLeft}>
                              <BookOpen color={colors.secondary.DEFAULT} size={15} />
                              <Text style={styles.syllabusToggleTitle}>
                                Course Curriculum ({course.syllabusModules.length} Modules)
                              </Text>
                            </View>
                            {isExpanded ? (
                              <ChevronDown color={colors.neutral.gray500} size={16} />
                            ) : (
                              <ChevronRight color={colors.neutral.gray500} size={16} />
                            )}
                          </TouchableOpacity>

                          {isExpanded && (
                            <View style={styles.syllabusDropdownList}>
                              {course.syllabusModules.map((module) => (
                                <View key={module.moduleNumber} style={styles.moduleCard}>
                                  <View style={styles.moduleHeaderRow}>
                                    <View style={styles.moduleNumberBadge}>
                                      <Text style={styles.moduleNumberText}>
                                        M{module.moduleNumber}
                                      </Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                      <Text style={styles.moduleTitleText}>{module.title}</Text>
                                      <Text style={styles.moduleLessonsCountText}>
                                        {module.lessonsCount} lessons
                                      </Text>
                                    </View>
                                  </View>
                                  <Text style={styles.moduleDescText}>{module.description}</Text>
                                  <View style={styles.moduleTopicsList}>
                                    {module.topics.map((topic, tIdx) => (
                                      <View key={tIdx} style={styles.topicRow}>
                                        <View style={styles.topicBullet} />
                                        <Text style={styles.topicText}>{topic}</Text>
                                      </View>
                                    ))}
                                  </View>
                                </View>
                              ))}
                            </View>
                          )}
                        </View>
                      )}

                      {/* Course Footer */}
                      <View style={styles.courseFooter}>
                        <View>
                          <Text style={styles.priceLabel}>Tuition Fee</Text>
                          <Text style={styles.priceValue}>{course.price}</Text>
                        </View>
                        <View style={styles.courseFooterActions}>
                          <TouchableOpacity
                            style={styles.courseShareBtn}
                            onPress={() => shareCourse(course)}
                            accessibilityLabel={`Share ${course.title}`}
                            activeOpacity={0.8}
                          >
                            <Share2 color={colors.secondary.DEFAULT} size={15} />
                            <Text style={styles.courseShareBtnText}>Share</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.courseDetailsBtn}
                            onPress={() => {
                              setExpandedSyllabus((prev) => ({ ...prev, [course.id]: true }));
                              setSelectedCourseDetails(course);
                              setCourseDetailsVisible(true);
                            }}
                            accessibilityLabel={`View details for ${course.title}`}
                            activeOpacity={0.8}
                          >
                            <Text style={styles.courseDetailsBtnText}>View Details</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.enrollButton}
                            onPress={() => handleOpenWizard(course.id)}
                            activeOpacity={0.85}
                          >
                            <Text style={styles.enrollButtonText}>Enroll Now</Text>
                            <ChevronRight color={colors.neutral.white} size={16} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </>
          )}

          {/* 2. COURSE BUNDLES TAB CARDS */}
          {activeTab === "bundles" && (
            <>
              <View style={styles.bundleBanner}>
                <Tag color="#15803d" size={22} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bundleBannerTitle}>Academy Course Bundles</Text>
                  <Text style={styles.bundleBannerSub}>
                    Curated learning paths composed directly from our backend curriculum. Save up to 25% by bundling multiple courses.
                  </Text>
                </View>
              </View>

              {filteredBundles.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <Layers color={colors.neutral.gray500} size={40} />
                  <Text style={styles.emptyStateTitle}>No Bundles Found</Text>
                  <Text style={styles.emptyStateSub}>
                    No course bundles match your search. Try searching with a different keyword or reset your filters.
                  </Text>
                  <TouchableOpacity
                    style={styles.emptyResetBtn}
                    onPress={handleResetBundleFilters}
                  >
                    <RotateCcw color={colors.neutral.white} size={14} />
                    <Text style={styles.emptyResetBtnText}>Clear All Filters</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  {paginatedBundles.map((track) => {
                    const isExpanded = !!expandedBundleCourses[track.id];
                    const totalCourses = track.coursesIncluded.length;
                    const displayedCourses = isExpanded
                      ? track.coursesIncluded
                      : track.coursesIncluded.slice(0, COURSES_PER_BUNDLE_PREVIEW);
                    const remainingCount = totalCourses - COURSES_PER_BUNDLE_PREVIEW;

                    return (
                      <View key={track.id} style={styles.bundleCard}>
                        {/* Top Header Row with Discount and Share */}
                        <View style={styles.bundleHeaderRow}>
                          <View style={styles.bundleDiscountBadge}>
                            <Text style={styles.bundleDiscountText}>Save {track.discountPercentage}%</Text>
                          </View>
                          <TouchableOpacity
                            style={styles.bundleShareBtn}
                            onPress={() => shareBundle(track)}
                            accessibilityLabel={`Share ${track.title} Bundle`}
                            activeOpacity={0.8}
                          >
                            <Share2 color={colors.secondary.DEFAULT} size={14} />
                            <Text style={styles.bundleShareBtnText}>Share</Text>
                          </TouchableOpacity>
                        </View>

                        <Text style={styles.bundleTitle}>{track.title}</Text>
                        <Text style={styles.bundleTagline}>{track.tagline}</Text>
                        <Text style={styles.bundleDescText}>{track.description}</Text>

                        {/* Included Courses with Preview Limit & Toggle */}
                        <View style={styles.includedCoursesBox}>
                          <View style={styles.includedHeaderRow}>
                            <Text style={styles.includedLabel}>
                              Courses Included in Bundle ({totalCourses}):
                            </Text>
                          </View>
                          {displayedCourses.map((cName, i) => (
                            <View key={i} style={styles.includedCourseRow}>
                              <CheckCircle2 color={colors.primary.DEFAULT} size={14} />
                              <Text style={styles.includedCourseText}>{cName}</Text>
                            </View>
                          ))}
                          {totalCourses > COURSES_PER_BUNDLE_PREVIEW && (
                            <TouchableOpacity
                              style={styles.toggleBundlePreviewBtn}
                              onPress={() => toggleBundleCoursesExpanded(track.id)}
                              activeOpacity={0.7}
                            >
                              <Text style={styles.toggleBundlePreviewText}>
                                {isExpanded
                                  ? "Show Fewer Courses"
                                  : `+${remainingCount} more courses (Show all)`}
                              </Text>
                              <ChevronDown
                                color={colors.secondary.DEFAULT}
                                size={14}
                                style={isExpanded ? { transform: [{ rotate: "180deg" }] } : undefined}
                              />
                            </TouchableOpacity>
                          )}
                        </View>

                        {/* Career Outcomes */}
                        <View style={styles.careerOutcomesBox}>
                          <Text style={styles.careerOutcomesLabel}>Career Preparation &amp; Outcomes:</Text>
                          {track.careerOutcomes.map((outcome, oIdx) => (
                            <View key={oIdx} style={styles.outcomeRow}>
                              <Award color={colors.secondary.DEFAULT} size={14} />
                              <Text style={styles.outcomeText}>{outcome}</Text>
                            </View>
                          ))}
                        </View>

                        {/* Bundle Footer with Details and Enroll buttons */}
                        <View style={styles.bundleFooter}>
                          <View>
                            <Text style={styles.originalPriceText}>{track.originalPrice}</Text>
                            <Text style={styles.bundlePriceText}>{track.bundlePrice}</Text>
                          </View>
                          <View style={styles.bundleFooterActions}>
                            <TouchableOpacity
                              style={styles.bundleDetailsBtn}
                              onPress={() => {
                                setSelectedDetailsBundle(track);
                                setBundleDetailsVisible(true);
                              }}
                              activeOpacity={0.85}
                            >
                              <Text style={styles.bundleDetailsBtnText}>Details</Text>
                              <ChevronRight color={colors.secondary.DEFAULT} size={14} />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.enrollBundleBtn}
                              onPress={() => handleOpenWizard(undefined, track.id)}
                              activeOpacity={0.85}
                            >
                              <Text style={styles.enrollBundleBtnText}>Enroll</Text>
                              <ChevronRight color={colors.neutral.white} size={16} />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    );
                  })}

                  {/* Bundle Pagination Controls */}
                  <View style={styles.paginationContainer}>
                    <Text style={styles.paginationSummaryText}>
                      Showing {(bundlePagination.currentPage - 1) * BUNDLES_PER_PAGE + 1} -{" "}
                      {Math.min(bundlePagination.currentPage * BUNDLES_PER_PAGE, filteredBundles.length)} of{" "}
                      {filteredBundles.length} bundles
                    </Text>

                    {bundlePagination.totalPages > 1 && (
                      <View style={styles.paginationNavRow}>
                        <TouchableOpacity
                          style={[
                            styles.pageNavBtn,
                            bundlePagination.currentPage <= 1 && styles.pageNavBtnDisabled,
                          ]}
                          onPress={() => {
                            if (bundlePagination.currentPage > 1) {
                              setBundleCurrentPage((p) => p - 1);
                              scrollToTop();
                            }
                          }}
                          disabled={bundlePagination.currentPage <= 1}
                        >
                          <ChevronLeft
                            color={
                              bundlePagination.currentPage <= 1
                                ? colors.neutral.gray400
                                : colors.secondary.DEFAULT
                            }
                            size={16}
                          />
                          <Text
                            style={[
                              styles.pageNavBtnText,
                              bundlePagination.currentPage <= 1 && styles.pageNavBtnTextDisabled,
                            ]}
                          >
                            Prev
                          </Text>
                        </TouchableOpacity>

                        <View style={styles.pagePillsRow}>
                          {Array.from({ length: bundlePagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
                            <TouchableOpacity
                              key={pageNum}
                              style={[
                                styles.pageNumberPill,
                                pageNum === bundlePagination.currentPage && styles.pageNumberPillActive,
                              ]}
                              onPress={() => {
                                setBundleCurrentPage(pageNum);
                                scrollToTop();
                              }}
                            >
                              <Text
                                style={[
                                  styles.pageNumberText,
                                  pageNum === bundlePagination.currentPage && styles.pageNumberTextActive,
                                ]}
                              >
                                {pageNum}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>

                        <TouchableOpacity
                          style={[
                            styles.pageNavBtn,
                            bundlePagination.currentPage >= bundlePagination.totalPages && styles.pageNavBtnDisabled,
                          ]}
                          onPress={() => {
                            if (bundlePagination.currentPage < bundlePagination.totalPages) {
                              setBundleCurrentPage((p) => p + 1);
                              scrollToTop();
                            }
                          }}
                          disabled={bundlePagination.currentPage >= bundlePagination.totalPages}
                        >
                          <Text
                            style={[
                              styles.pageNavBtnText,
                              bundlePagination.currentPage >= bundlePagination.totalPages && styles.pageNavBtnTextDisabled,
                            ]}
                          >
                            Next
                          </Text>
                          <ChevronRight
                            color={
                              bundlePagination.currentPage >= bundlePagination.totalPages
                                ? colors.neutral.gray400
                                : colors.secondary.DEFAULT
                            }
                            size={16}
                          />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </>
              )}
            </>
          )}

          {/* 3. ENROLLED CLASSES (LMS) */}
          {activeTab === "enrolled" && (
            <>
              <View style={styles.sectionHeaderRow}>
                <Zap color={colors.secondary.DEFAULT} size={18} />
                <Text style={styles.sectionTitle}>Your Enrolled Masterclasses</Text>
              </View>
              <Text style={styles.sectionSubtitle}>
                Pick up right where you left off and access your cohort course materials.
              </Text>

              {userCourses.length === 0 ? (
                <View style={styles.emptyLmsCard}>
                  <GraduationCap color={colors.neutral.gray500} size={48} />
                  <Text style={styles.emptyLmsTitle}>No Classes Currently Active</Text>
                  <Text style={styles.emptyLmsSub}>
                    You have not enrolled in any Academy cohort masterclasses yet. Browse our catalog to get started.
                  </Text>
                  <TouchableOpacity
                    style={styles.emptyBrowseBtn}
                    onPress={() => handleTabChange("courses")}
                  >
                    <Text style={styles.emptyBrowseBtnText}>Browse Academy Catalog</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                userCourses.map((course, idx) => {
                  const progress = course.progress || 35;
                  return (
                    <View key={course.id || idx} style={styles.enrolledCard}>
                      <View style={styles.enrolledTop}>
                        <View style={styles.levelBadge}>
                          <Text style={styles.levelBadgeText}>{course.level || "Beginner"}</Text>
                        </View>
                        <Text style={styles.enrolledProgressPercent}>{progress}% Complete</Text>
                      </View>

                      <Text style={styles.courseTitleText}>{course.title}</Text>
                      <Text style={styles.metaText}>
                        {course.nextLesson || "Next: Chapter 5 - Production Workflows & Pipeline"}
                      </Text>

                      <View style={styles.lmsProgressBarBg}>
                        <View style={[styles.lmsProgressBarFill, { width: `${progress}%` }]} />
                      </View>

                      <TouchableOpacity
                        style={styles.continueLmsBtn}
                        onPress={() => setSelectedClassroomCourse(course)}
                        activeOpacity={0.85}
                      >
                        <BookOpen color={colors.neutral.white} size={16} />
                        <Text style={styles.continueLmsBtnText}>Resume Chapter</Text>
                        <ChevronRight color={colors.neutral.white} size={16} />
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </>
          )}
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Floating "Back to Top" Action Button */}
      {showScrollTop && (
        <TouchableOpacity
          style={[styles.floatingTopBtn, { bottom: resolveBackToTopOffset(0) }]}
          onPress={scrollToTop}
          activeOpacity={0.85}
        >
          <ArrowUp color={colors.neutral.white} size={16} />
          <Text style={styles.floatingTopBtnText}>Back to Top</Text>
        </TouchableOpacity>
      )}

      {/* Floating Sticky Bottom CTA — reports its height so Ask AI sits above it */}
      <View style={styles.stickyFooterWrap} pointerEvents="box-none">
        <View
          style={styles.stickyFooter}
          onLayout={(event) => reportFooterHeight(event.nativeEvent.layout.height)}
        >
        <View style={styles.stickyFooterTextCol}>
          <Text style={styles.stickyFooterTitle}>Ready to accelerate your career?</Text>
          <Text style={styles.stickyFooterSub}>Apply for live cohort or self-paced track.</Text>
        </View>
        <TouchableOpacity
          style={styles.stickyFooterBtn}
          onPress={() => handleOpenWizard()}
          activeOpacity={0.85}
        >
          <GraduationCap color={colors.neutral.white} size={18} />
          <Text style={styles.stickyFooterBtnText}>Apply Now</Text>
        </TouchableOpacity>
        </View>
      </View>

      {/* Cross-sell: learners who would rather have it built than learn it */}
      <TouchableOpacity
        style={styles.crossSellRow}
        onPress={() => router.push("/(tabs)/studio")}
        activeOpacity={0.85}
        accessibilityLabel="Need us to build it for you? Open Bravework Studio"
      >
        <Briefcase color={colors.secondary.DEFAULT} size={16} />
        <View style={styles.crossSellTextCol}>
          <Text style={styles.crossSellTitle}>Need us to build it for you?</Text>
          <Text style={styles.crossSellSub}>Our studio team ships it. Proposals in 24 hours.</Text>
        </View>
        <ChevronRight color={colors.neutral.gray400} size={18} />
      </TouchableOpacity>

      {/* In-app course details sheet */}
      <CourseDetailsModal
        visible={courseDetailsVisible}
        course={selectedCourseDetails}
        onClose={() => setCourseDetailsVisible(false)}
        onEnroll={(courseId) => handleOpenWizard(courseId)}
        onRequestBuild={() => {
          setCourseDetailsVisible(false);
          router.push("/(tabs)/studio");
        }}
      />

      {/* Featured student work / alumni detail */}
      <Modal
        visible={!!selectedAlumni}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedAlumni(null)}
      >
        <View style={styles.alumniModalBackdrop}>
          <View style={styles.alumniModalCard}>
            <View style={styles.alumniModalHeader}>
              <Text style={styles.alumniModalTitle} numberOfLines={2}>
                {selectedAlumni?.projectTitle}
              </Text>
              <TouchableOpacity onPress={() => setSelectedAlumni(null)} accessibilityLabel="Close">
                <X color={colors.neutral.gray700} size={20} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
              <Text style={styles.alumniModalMeta}>
                {[selectedAlumni?.studentName, selectedAlumni?.courseName, selectedAlumni?.year]
                  .filter(Boolean)
                  .join(" • ")}
              </Text>
              {selectedAlumni?.description ? (
                <Text style={styles.alumniModalDesc}>{selectedAlumni.description}</Text>
              ) : null}
              {selectedAlumni?.tools?.length ? (
                <View style={styles.alumniToolsRow}>
                  {selectedAlumni.tools.map((tool, idx) => (
                    <View key={idx} style={styles.toolBadge}>
                      <Text style={styles.toolBadgeText}>{tool}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
              {selectedAlumni?.achievement ? (
                <View style={styles.alumniAchievementBox}>
                  <Star color="#eab308" size={13} />
                  <Text style={styles.alumniAchievementText}>{selectedAlumni.achievement}</Text>
                </View>
              ) : null}
              {selectedAlumni?.linkUrl ? (
                <TouchableOpacity
                  style={styles.alumniModalLink}
                  onPress={() => Linking.openURL(selectedAlumni.linkUrl as string).catch(() => {})}
                >
                  <Text style={styles.alumniModalLinkText}>Open project link</Text>
                </TouchableOpacity>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 3-Stage Academy Wizard Modal */}
      <AcademyWizardModal
        visible={wizardVisible}
        onClose={() => setWizardVisible(false)}
        initialCourseId={wizardInitialCourseId}
        initialTrackId={wizardInitialTrackId}
        initialFormatId={wizardInitialFormatId}
        coursesCatalog={coursesCatalog}
        careerTracks={composedBundles}
        onSuccess={() => {
          fetchUserCourses();
        }}
      />

      {/* LMS Interactive Course Classroom & Session Player Modal */}
      <CourseClassroomModal
        visible={!!selectedClassroomCourse}
        course={selectedClassroomCourse}
        allCourses={coursesCatalog as any}
        onClose={() => setSelectedClassroomCourse(null)}
        onProgressChange={fetchUserCourses}
      />

      {/* Secure Checkout & Payment Gateway Modal */}
      <PaymentCheckoutModal
        visible={!!activePaymentRequest}
        paymentRequest={activePaymentRequest}
        onClose={() => setActivePaymentRequest(null)}
        onSuccess={() => {
          setActivePaymentRequest(null);
          fetchUserCourses();
        }}
      />

      {/* Dedicated Course Bundle Details & Career Pathway Modal */}
      <BundleDetailsModal
        visible={bundleDetailsVisible}
        bundle={selectedDetailsBundle}
        onClose={() => {
          setBundleDetailsVisible(false);
          setSelectedDetailsBundle(null);
        }}
        onEnroll={(bundleId, trackId) => {
          setBundleDetailsVisible(false);
          setSelectedDetailsBundle(null);
          handleOpenWizard(undefined, trackId || bundleId);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  container: {
    flex: 1,
  },
  heroSection: {
    backgroundColor: colors.primary.DEFAULT,
    padding: 20,
    paddingTop: 28,
    paddingBottom: 20,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray100,
    lineHeight: 18,
    marginBottom: 16,
  },
  heroCtaBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: "flex-start",
    gap: 8,
    marginBottom: 0,
  },
  heroCtaBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
  stickyControlsWrapper: {
    backgroundColor: colors.neutral.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
    zIndex: 10,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  stickyFilterSection: {
    marginTop: 6,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: colors.neutral.gray100,
    borderRadius: 12,
    padding: 4,
    marginBottom: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: colors.neutral.white,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray500,
  },
  segmentTextActive: {
    color: colors.secondary.DEFAULT,
    fontWeight: "bold",
  },
  floatingTopBtn: {
    position: "absolute",
    // bottom is set at render time from resolveBackToTopOffset(), so the button
    // always sits above the Ask AI pill instead of under it.
    right: 18,
    backgroundColor: colors.secondary.DEFAULT,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
    zIndex: 99,
  },
  floatingTopBtnText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  enrolledBannerSection: {
    padding: 16,
    paddingBottom: 0,
  },
  quickEnrolledCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginTop: 8,
  },
  quickEnrolledTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  quickCourseTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    flex: 1,
  },
  quickProgressText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  quickProgressBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.neutral.gray200,
    marginBottom: 10,
    overflow: "hidden",
  },
  quickProgressBarFill: {
    height: "100%",
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 3,
  },
  quickResumeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-end",
  },
  quickResumeBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  showcaseSection: {
    padding: 16,
    paddingBottom: 4,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 12,
    lineHeight: 16,
  },
  alumniScrollContent: {
    gap: 12,
    paddingRight: 16,
  },
  alumniCard: {
    width: 270,
    backgroundColor: colors.neutral.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  alumniViewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
  },
  alumniViewBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  showcaseEmpty: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 14,
  },
  showcaseEmptyText: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 18,
  },
  alumniModalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  alumniModalCard: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    maxHeight: "80%",
  },
  alumniModalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 6,
  },
  alumniModalTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  alumniModalMeta: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    marginBottom: 10,
  },
  alumniModalDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.neutral.gray700,
    marginBottom: 10,
  },
  alumniModalLink: {
    marginTop: 12,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: "#ecfdf5",
  },
  alumniModalLinkText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.dark,
  },
  alumniBadgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  alumniCourseText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
    flex: 1,
  },
  alumniYearText: {
    fontSize: 10,
    color: colors.neutral.gray500,
  },
  alumniTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  alumniStudent: {
    fontSize: 12,
    color: colors.neutral.gray700,
    marginBottom: 6,
  },
  alumniDesc: {
    fontSize: 11,
    color: colors.neutral.gray700,
    lineHeight: 15,
    marginBottom: 10,
  },
  alumniToolsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  toolBadge: {
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  toolBadgeText: {
    fontSize: 10,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  alumniAchievementBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fefce8",
    padding: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#fef08a",
  },
  alumniAchievementText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#854d0e",
    flex: 1,
  },
  tabBody: {
    padding: 16,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  searchClearBtn: {
    padding: 4,
  },
  filterSectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.neutral.gray500,
    textTransform: "uppercase",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  categoryScroll: {
    marginBottom: 12,
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
  },
  catPillActive: {
    backgroundColor: colors.secondary.DEFAULT,
  },
  catPillText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  catPillTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  levelScroll: {
    marginBottom: 14,
    gap: 8,
  },
  levelPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.neutral.gray100,
    borderWidth: 1,
    borderColor: "transparent",
  },
  levelPillActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  levelPillText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "600",
  },
  levelPillTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  resultsBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    paddingHorizontal: 2,
  },
  resultsCountText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    fontWeight: "500",
  },
  resultsCountHighlight: {
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  clearFiltersBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  clearFiltersText: {
    fontSize: 12,
    color: colors.secondary.DEFAULT,
    fontWeight: "bold",
  },
  emptyStateBox: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginTop: 8,
    marginBottom: 24,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginTop: 12,
    marginBottom: 6,
  },
  emptyStateSub: {
    fontSize: 13,
    color: colors.neutral.gray500,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 16,
  },
  emptyResetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.secondary.DEFAULT,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyResetBtnText: {
    color: colors.neutral.white,
    fontSize: 13,
    fontWeight: "bold",
  },
  courseCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  courseTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  courseHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  courseIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#f0fdf4",
    alignItems: "center",
    justifyContent: "center",
  },
  courseCategoryText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    textTransform: "uppercase",
  },
  courseLevelBadge: {
    fontSize: 10,
    color: colors.tertiary.DEFAULT,
    fontWeight: "bold",
  },
  courseHeaderRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  courseTopShareBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fefce8",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#854d0e",
  },
  studentCountText: {
    fontSize: 10,
    color: colors.neutral.gray500,
  },
  courseTitleText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 2,
  },
  courseTaglineText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary.DEFAULT,
    marginBottom: 6,
  },
  courseDescText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 17,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 10,
  },
  metaCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  softwareTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  softwareTag: {
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  softwareTagText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  deliverablesBox: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 10,
    padding: 10,
    gap: 6,
    marginBottom: 12,
  },
  deliverablesLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray700,
    textTransform: "uppercase",
  },
  skillsGrid: {
    gap: 6,
  },
  skillItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  skillItemText: {
    fontSize: 11,
    color: colors.neutral.gray900,
    flex: 1,
  },
  syllabusSection: {
    marginBottom: 12,
  },
  syllabusToggleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  syllabusToggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  syllabusToggleTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.secondary.DEFAULT,
  },
  syllabusDropdownList: {
    marginTop: 10,
    gap: 8,
  },
  moduleCard: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  moduleHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  moduleNumberBadge: {
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  moduleNumberText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
  },
  moduleLessonsCountText: {
    fontSize: 10,
    color: colors.neutral.gray500,
  },
  moduleTitleText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  moduleDescText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    lineHeight: 15,
    marginBottom: 6,
  },
  moduleTopicsList: {
    gap: 3,
  },
  topicRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  topicBullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary.DEFAULT,
  },
  topicText: {
    fontSize: 10,
    color: colors.neutral.gray700,
  },
  courseFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 12,
  },
  priceLabel: {
    fontSize: 10,
    color: colors.neutral.gray500,
    textTransform: "uppercase",
  },
  priceValue: {
    fontSize: 17,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  enrollButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 4,
  },
  enrollButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  courseFooterActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  courseShareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    backgroundColor: colors.neutral.white,
  },
  courseShareBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.secondary.DEFAULT,
  },
  courseDetailsBtn: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
    backgroundColor: "#ecfdf5",
  },
  courseDetailsBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.dark,
  },
  catalogLoadingBox: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 10,
  },
  catalogLoadingText: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  bundleBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ecfdf5",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#a7f3d0",
    gap: 12,
    marginBottom: 16,
  },
  bundleBannerTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#065f46",
  },
  bundleBannerSub: {
    fontSize: 11,
    color: "#047857",
    lineHeight: 16,
    marginTop: 2,
  },
  bundleCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  bundleHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  bundleShareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  bundleShareBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  bundleDiscountBadge: {
    backgroundColor: colors.tertiary.DEFAULT,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  bundleDiscountText: {
    color: colors.neutral.white,
    fontSize: 10,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  bundleTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 4,
  },
  bundleTagline: {
    fontSize: 12,
    color: colors.primary.DEFAULT,
    fontWeight: "600",
    marginBottom: 6,
  },
  bundleDescText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 16,
    marginBottom: 12,
  },
  includedCoursesBox: {
    backgroundColor: colors.neutral.gray50,
    padding: 10,
    borderRadius: 8,
    gap: 6,
    marginBottom: 10,
  },
  includedHeaderRow: {
    marginBottom: 2,
  },
  toggleBundlePreviewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
  },
  toggleBundlePreviewText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  includedLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray700,
    textTransform: "uppercase",
  },
  includedCourseRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  includedCourseText: {
    fontSize: 11,
    color: colors.neutral.gray900,
  },
  careerOutcomesBox: {
    backgroundColor: "#f8fafc",
    padding: 10,
    borderRadius: 8,
    gap: 6,
    marginBottom: 12,
  },
  careerOutcomesLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    textTransform: "uppercase",
  },
  outcomeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  outcomeText: {
    fontSize: 11,
    color: colors.neutral.gray900,
  },
  bundleFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 12,
  },
  originalPriceText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    textDecorationLine: "line-through",
  },
  bundlePriceText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  enrollBundleBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 4,
  },
  enrollBundleBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  bundleFooterActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bundleDetailsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.secondary.DEFAULT,
    backgroundColor: colors.neutral.white,
  },
  bundleDetailsBtnText: {
    color: colors.secondary.DEFAULT,
    fontWeight: "bold",
    fontSize: 12,
  },
  paginationContainer: {
    backgroundColor: colors.neutral.white,
    borderRadius: 14,
    padding: 14,
    marginTop: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    alignItems: "center",
    gap: 12,
  },
  paginationSummaryText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    fontWeight: "500",
  },
  paginationNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  pageNavBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    backgroundColor: colors.neutral.white,
  },
  pageNavBtnDisabled: {
    borderColor: colors.neutral.gray200,
    backgroundColor: colors.neutral.gray50,
  },
  pageNavBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.secondary.DEFAULT,
  },
  pageNavBtnTextDisabled: {
    color: colors.neutral.gray400,
  },
  pagePillsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pageNumberPill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  pageNumberPillActive: {
    backgroundColor: colors.secondary.DEFAULT,
  },
  pageNumberText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  pageNumberTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  emptyLmsCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    gap: 8,
  },
  emptyLmsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  emptyLmsSub: {
    fontSize: 12,
    color: colors.neutral.gray500,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 8,
  },
  emptyBrowseBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  emptyBrowseBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  enrolledCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 12,
  },
  enrolledTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  levelBadge: {
    backgroundColor: "#fff7ed",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  levelBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.tertiary.DEFAULT,
    textTransform: "uppercase",
  },
  enrolledProgressPercent: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  lmsProgressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.neutral.gray200,
    marginVertical: 12,
    overflow: "hidden",
  },
  lmsProgressBarFill: {
    height: "100%",
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 4,
  },
  continueLmsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  continueLmsBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  stickyFooterWrap: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  stickyFooter: {
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.neutral.white,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 4,
  },
  stickyFooterTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  stickyFooterTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  stickyFooterSub: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  stickyFooterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  stickyFooterBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  crossSellRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    borderRadius: 14,
  },
  crossSellTextCol: {
    flex: 1,
    gap: 2,
  },
  crossSellTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: colors.secondary.DEFAULT,
  },
  crossSellSub: {
    fontSize: 11,
    color: colors.neutral.gray600,
  },
  kidsSearchNotice: {
    marginTop: 8,
    backgroundColor: "#FDF2F8",
    borderWidth: 1,
    borderColor: "#FBCFE8",
    borderRadius: 10,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  kidsSearchNoticeText: {
    flex: 1,
    fontSize: 11,
    color: "#9D174D",
  },
  kidsSearchNoticeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#FCE7F3",
    borderRadius: 6,
  },
  kidsSearchNoticeBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#DB2777",
  },
  catPillKids: {
    backgroundColor: "#FDF2F8",
    borderColor: "#FBCFE8",
    borderWidth: 1,
  },
  catPillKidsText: {
    color: "#DB2777",
  },
});
