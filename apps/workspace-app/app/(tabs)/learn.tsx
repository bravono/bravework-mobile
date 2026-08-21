import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { useAuth } from "../../context/auth";
import {
  GraduationCap,
  Layers,
  BookOpen,
  Clock,
  User,
  Search,
  CheckCircle2,
  Zap,
  Tag,
  ChevronRight,
} from "lucide-react-native";

type AcademyTab = "courses" | "bundles" | "enrolled";

interface CourseItem {
  id: string;
  title: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advance";
  instructor: string;
  duration: string;
  chaptersCount: number;
  price: string;
  rating: string;
  description: string;
}

interface BundleItem {
  id: string;
  title: string;
  tagline: string;
  coursesIncluded: string[];
  totalHours: string;
  originalPrice: string;
  bundlePrice: string;
  discountPercentage: number;
}

const COURSES: CourseItem[] = [
  {
    id: "blender-3d",
    title: "Introduction to 3D Modeling with Blender",
    category: "3D & Animation",
    level: "Beginner",
    instructor: "David Okon",
    duration: "6 Weeks",
    chaptersCount: 14,
    price: "₦35,000",
    rating: "4.9",
    description: "Master Blender's interface, mesh topology, hard surface modeling, procedural texturing, and Cycles lighting.",
  },
  {
    id: "unreal-5",
    title: "Unreal Engine 5: Real-time Cinematic Environments",
    category: "Game Dev",
    level: "Intermediate",
    instructor: "Tunde Bakare",
    duration: "8 Weeks",
    chaptersCount: 20,
    price: "₦55,000",
    rating: "5.0",
    description: "Build immersive photorealistic virtual worlds with Lumen global illumination, Nanite geometry, and Niagara VFX.",
  },
  {
    id: "character-rigging",
    title: "Character Rigging & Facial Animation Masterclass",
    category: "3D & Animation",
    level: "Advance",
    instructor: "Amara Nwosu",
    duration: "5 Weeks",
    chaptersCount: 12,
    price: "₦45,000",
    rating: "4.8",
    description: "Create production-ready IK/FK skeletal rigs, custom blendshapes, corrective shape keys, and skin weighting.",
  },
  {
    id: "vfx-compositing",
    title: "VFX Compositing & Dynamic Simulations in Houdini",
    category: "VFX & CGI",
    level: "Advance",
    instructor: "Emeka John",
    duration: "7 Weeks",
    chaptersCount: 16,
    price: "₦60,000",
    rating: "4.9",
    description: "Learn particle simulations, smoke, fire, pyro shaders, and high-impact VFX compositing techniques.",
  },
];

const BUNDLES: BundleItem[] = [
  {
    id: "3d-master-bundle",
    title: "Full 3D Animator & VFX Specialist Track",
    tagline: "The complete pipeline from Blender modeling to Houdini VFX and character animation.",
    coursesIncluded: [
      "Introduction to 3D Modeling with Blender",
      "Character Rigging & Facial Animation",
      "VFX Compositing in Houdini",
    ],
    totalHours: "45+ Hours of Instruction",
    originalPrice: "₦140,000",
    bundlePrice: "₦95,000",
    discountPercentage: 32,
  },
  {
    id: "game-dev-bundle",
    title: "AAA Game Art & Unreal Engine 5 Career Bundle",
    tagline: "Everything you need to build game assets, level designs, and real-time cinematic trailers.",
    coursesIncluded: [
      "Introduction to 3D Modeling with Blender",
      "Unreal Engine 5 Real-time Cinematics",
    ],
    totalHours: "30+ Hours of Instruction",
    originalPrice: "₦90,000",
    bundlePrice: "₦65,000",
    discountPercentage: 28,
  },
];

export default function LearnScreen() {
  const { user, promptAuthWithIntent, pendingAction, clearPendingAction } = useAuth();
  const [activeTab, setActiveTab] = useState<AcademyTab>("courses");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Resume pending course enrollment after login
  React.useEffect(() => {
    if (user && pendingAction?.type === "enroll_course") {
      const { title, price } = pendingAction.payload;
      clearPendingAction();
      Alert.alert(
        "Welcome Back!",
        `Ready to complete your enrollment in "${title}" for ${price}?`,
        [
          { text: "Later", style: "cancel" },
          {
            text: "Proceed to Payment",
            onPress: () => {
              Alert.alert("Enrollment Successful", "You have enrolled in this class! It is now available in your Dashboard.");
            },
          },
        ]
      );
    }
  }, [user, pendingAction]);

  const categories = ["All", "3D & Animation", "Game Dev", "VFX & CGI"];

  const filteredCourses = COURSES.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || c.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleEnroll = (title: string, price: string) => {
    if (!user) {
      promptAuthWithIntent({
        type: "enroll_course",
        title: `Enroll in ${title}`,
        payload: { title, price },
        targetTab: "learn",
      });
      return;
    }

    Alert.alert(
      "Enroll in Course",
      `Would you like to enroll in "${title}" for ${price}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Proceed to Payment",
          onPress: () => {
            Alert.alert("Enrollment Successful", "You have enrolled in this class! It is now available in your Dashboard.");
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Academy Header */}
      <View style={styles.header}>
        <View style={styles.headerBadge}>
          <GraduationCap color="#86efac" size={14} />
          <Text style={styles.headerBadgeText}>Bravework Academy</Text>
        </View>
        <Text style={styles.headerTitle}>Learn From Industry Creators</Text>
        <Text style={styles.headerSubtitle}>
          Master high-demand 3D animation, VFX, and game development skills with hands-on mentor feedback.
        </Text>

        {/* 3-Way Segment Switcher */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "courses" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("courses")}
          >
            <BookOpen color={activeTab === "courses" ? colors.secondary.DEFAULT : colors.neutral.gray200} size={14} />
            <Text style={[styles.segmentText, activeTab === "courses" && styles.segmentTextActive]}>
              Courses
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "bundles" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("bundles")}
          >
            <Layers color={activeTab === "bundles" ? colors.secondary.DEFAULT : colors.neutral.gray200} size={14} />
            <Text style={[styles.segmentText, activeTab === "bundles" && styles.segmentTextActive]}>
              Bundles
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "enrolled" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("enrolled")}
          >
            <Zap color={activeTab === "enrolled" ? colors.secondary.DEFAULT : colors.neutral.gray200} size={14} />
            <Text style={[styles.segmentText, activeTab === "enrolled" && styles.segmentTextActive]}>
              My Classes
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 1. COURSES TAB */}
      {activeTab === "courses" && (
        <View style={styles.tabBody}>
          {/* Search bar */}
          <View style={styles.searchBox}>
            <Search color={colors.neutral.gray500} size={18} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search courses, instructors, topics..."
              placeholderTextColor={colors.neutral.gray500}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Category Filter Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catPill, selectedCategory === cat && styles.catPillActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.catPillText, selectedCategory === cat && styles.catPillTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Course Cards */}
          {filteredCourses.map((course) => (
            <View key={course.id} style={styles.courseCard}>
              <View style={styles.courseTopRow}>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelBadgeText}>{course.level}</Text>
                </View>
                <Text style={styles.categoryBadgeText}>{course.category}</Text>
              </View>

              <Text style={styles.courseTitleText}>{course.title}</Text>
              <Text style={styles.courseDescText} numberOfLines={2}>{course.description}</Text>

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <User color={colors.neutral.gray500} size={13} />
                  <Text style={styles.metaText}>{course.instructor}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Clock color={colors.neutral.gray500} size={13} />
                  <Text style={styles.metaText}>{course.duration} ({course.chaptersCount} Chapters)</Text>
                </View>
              </View>

              <View style={styles.courseFooter}>
                <View>
                  <Text style={styles.priceLabel}>Tuition Fee</Text>
                  <Text style={styles.priceValue}>{course.price}</Text>
                </View>
                <TouchableOpacity
                  style={styles.enrollButton}
                  onPress={() => handleEnroll(course.title, course.price)}
                >
                  <Text style={styles.enrollButtonText}>Enroll Now</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* 2. BUNDLES TAB */}
      {activeTab === "bundles" && (
        <View style={styles.tabBody}>
          <View style={styles.bundleBanner}>
            <Tag color="#15803d" size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bundleBannerTitle}>Career Track Bundles</Text>
              <Text style={styles.bundleBannerSub}>
                Save up to 35% when you enroll in a multi-course curriculum track.
              </Text>
            </View>
          </View>

          {BUNDLES.map((bundle) => (
            <View key={bundle.id} style={styles.bundleCard}>
              <View style={styles.bundleDiscountBadge}>
                <Text style={styles.bundleDiscountText}>Save {bundle.discountPercentage}%</Text>
              </View>

              <Text style={styles.bundleTitle}>{bundle.title}</Text>
              <Text style={styles.bundleTagline}>{bundle.tagline}</Text>

              <View style={styles.includedCoursesBox}>
                <Text style={styles.includedLabel}>Included in this Bundle:</Text>
                {bundle.coursesIncluded.map((cName, i) => (
                  <View key={i} style={styles.includedCourseRow}>
                    <CheckCircle2 color={colors.primary.DEFAULT} size={14} />
                    <Text style={styles.includedCourseText}>{cName}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.bundleFooter}>
                <View>
                  <Text style={styles.originalPriceText}>{bundle.originalPrice}</Text>
                  <Text style={styles.bundlePriceText}>{bundle.bundlePrice}</Text>
                </View>
                <TouchableOpacity
                  style={styles.enrollBundleBtn}
                  onPress={() => handleEnroll(bundle.title, bundle.bundlePrice)}
                >
                  <Text style={styles.enrollBundleBtnText}>Get Bundle Track</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* 3. ENROLLED CLASSES (LMS) */}
      {activeTab === "enrolled" && (
        <View style={styles.tabBody}>
          <View style={styles.enrolledCard}>
            <View style={styles.enrolledTop}>
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>Beginner</Text>
              </View>
              <Text style={styles.enrolledProgressPercent}>35% Complete</Text>
            </View>

            <Text style={styles.courseTitleText}>Introduction to 3D Modeling with Blender</Text>
            <Text style={styles.metaText}>Next: Chapter 5 - Subsurface Modifiers & Topology</Text>

            <View style={styles.lmsProgressBarBg}>
              <View style={[styles.lmsProgressBarFill, { width: "35%" }]} />
            </View>

            <TouchableOpacity style={styles.continueLmsBtn}>
              <Text style={styles.continueLmsBtnText}>Resume Chapter 5</Text>
              <ChevronRight color={colors.neutral.white} size={16} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  header: {
    padding: 20,
    backgroundColor: colors.primary.DEFAULT,
    paddingTop: 24,
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  headerBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#86efac",
    textTransform: "uppercase",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray100,
    lineHeight: 18,
    marginBottom: 16,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 12,
    padding: 4,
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
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.white,
  },
  segmentTextActive: {
    color: colors.secondary.DEFAULT,
    fontWeight: "bold",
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
  categoryScroll: {
    marginBottom: 14,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
    marginRight: 8,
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
  courseCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  courseTopRow: {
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
  categoryBadgeText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    fontWeight: "600",
  },
  courseTitleText: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 4,
  },
  courseDescText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 16,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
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
  courseFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
  },
  priceLabel: {
    fontSize: 10,
    color: colors.neutral.gray500,
    textTransform: "uppercase",
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  enrollButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  enrollButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  bundleBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ecfdf5",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#a7f3d0",
    gap: 10,
    marginBottom: 14,
  },
  bundleBannerTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#065f46",
  },
  bundleBannerSub: {
    fontSize: 11,
    color: "#047857",
  },
  bundleCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  bundleDiscountBadge: {
    backgroundColor: colors.tertiary.DEFAULT,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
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
    color: colors.neutral.gray500,
    marginBottom: 10,
  },
  includedCoursesBox: {
    backgroundColor: colors.neutral.gray50,
    padding: 10,
    borderRadius: 8,
    gap: 6,
    marginBottom: 12,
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
    fontSize: 12,
    color: colors.neutral.gray900,
  },
  bundleFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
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
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  enrollBundleBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  enrolledCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  enrolledTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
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
});
