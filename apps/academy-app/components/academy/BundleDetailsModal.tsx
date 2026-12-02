import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  StatusBar,
  Share,
} from "react-native";
import { colors } from "@bravework/theme";
import { AcademyBundleDefinition } from "../../utils/academyData";
import { shareBundle } from "../../utils/shareUtils";
import {
  X,
  Share2,
  Layers,
  Tag,
  CheckCircle2,
  Award,
  Clock,
  BookOpen,
  Monitor,
  ChevronRight,
  Shield,
  Zap,
} from "lucide-react-native";

interface BundleDetailsModalProps {
  visible: boolean;
  bundle: AcademyBundleDefinition | null;
  onClose: () => void;
  onEnroll: (bundleId: string, trackId?: string) => void;
}

export default function BundleDetailsModal({
  visible,
  bundle,
  onClose,
  onEnroll,
}: BundleDetailsModalProps) {
  const [includeHardware, setIncludeHardware] = useState<boolean>(false);

  if (!bundle) return null;

  const handleShare = () => {
    shareBundle(bundle, Share.share);
  };

  const handleEnroll = () => {
    onEnroll(bundle.id, bundle.id);
  };

  const bundleCourses = bundle.bundleCourses || [];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <X color={colors.neutral.gray700} size={20} />
          </TouchableOpacity>

          <Text style={styles.topBarTitle} numberOfLines={1}>
            Bundle Details
          </Text>

          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Share2 color={colors.secondary.DEFAULT} size={18} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Badge Row */}
          <View style={styles.badgeRow}>
            <View style={styles.pathBadge}>
              <Layers color="#15803d" size={13} />
              <Text style={styles.pathBadgeText}>Career Pathway</Text>
            </View>

            {bundle.discountPercentage > 0 && (
              <View style={styles.discountBadge}>
                <Tag color="#166534" size={13} />
                <Text style={styles.discountBadgeText}>
                  Save {bundle.discountPercentage}%
                </Text>
              </View>
            )}
          </View>

          {/* Title and Description */}
          <Text style={styles.bundleTitle}>{bundle.title}</Text>
          <Text style={styles.bundleTagline}>{bundle.tagline}</Text>
          <Text style={styles.bundleDesc}>{bundle.description}</Text>

          {/* Pricing Box */}
          <View style={styles.pricingCard}>
            <View style={styles.pricingRow}>
              <View>
                <Text style={styles.pricingLabel}>Bundle Tuition Fee</Text>
                <View style={styles.priceValueRow}>
                  <Text style={styles.bundlePriceText}>{bundle.bundlePrice}</Text>
                  {bundle.originalPrice && bundle.originalPrice !== bundle.bundlePrice && (
                    <Text style={styles.originalPriceText}>{bundle.originalPrice}</Text>
                  )}
                </View>
                {bundle.bundlePriceUSD && (
                  <Text style={styles.priceUsdText}>
                    International: {bundle.bundlePriceUSD} USD
                  </Text>
                )}
              </View>

              <View style={styles.savingsBox}>
                <Text style={styles.savingsTitle}>
                  {bundle.discountPercentage}% OFF
                </Text>
                <Text style={styles.savingsSub}>Bundle Saving</Text>
              </View>
            </View>
          </View>

          {/* Hardware Rental Option */}
          <TouchableOpacity
            style={[
              styles.hardwareCard,
              includeHardware && styles.hardwareCardSelected,
            ]}
            onPress={() => setIncludeHardware(!includeHardware)}
            activeOpacity={0.8}
          >
            <View style={styles.hardwareCheckbox}>
              <View
                style={[
                  styles.checkboxInner,
                  includeHardware && styles.checkboxInnerActive,
                ]}
              >
                {includeHardware && <CheckCircle2 color="#2563eb" size={18} />}
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.hardwareTitleRow}>
                <Monitor color={colors.secondary.DEFAULT} size={15} />
                <Text style={styles.hardwareTitle}>Add Hardware Rental Gear</Text>
              </View>
              <Text style={styles.hardwareSubtitle}>
                Get an extra 10% off high-end PC workstations during your course cohort.
              </Text>
            </View>
          </TouchableOpacity>

          {/* Curriculum Breakdown */}
          <View style={styles.curriculumSection}>
            <View style={styles.sectionHeaderRow}>
              <BookOpen color={colors.secondary.DEFAULT} size={18} />
              <Text style={styles.sectionTitle}>
                Courses in this Bundle ({bundle.coursesIncluded.length})
              </Text>
            </View>
            <Text style={styles.sectionSub}>
              A comprehensive curriculum designed to take you from fundamentals to production mastery.
            </Text>

            <View style={styles.coursesList}>
              {bundleCourses.length > 0
                ? bundleCourses.map((c, idx) => (
                    <View key={c.id || idx} style={styles.courseItemCard}>
                      <View style={styles.courseItemTop}>
                        <View style={styles.stepBadge}>
                          <Text style={styles.stepBadgeText}>Step {idx + 1}</Text>
                        </View>
                        <Text style={styles.courseItemLevel}>{c.level}</Text>
                      </View>

                      <Text style={styles.courseItemTitle}>{c.title}</Text>
                      <Text style={styles.courseItemDesc} numberOfLines={3}>
                        {c.description}
                      </Text>

                      <View style={styles.courseItemMeta}>
                        <View style={styles.metaCol}>
                          <Clock color={colors.neutral.gray500} size={13} />
                          <Text style={styles.metaColText}>{c.duration}</Text>
                        </View>
                        {c.software && c.software.length > 0 && (
                          <View style={styles.toolsRow}>
                            {c.software.slice(0, 3).map((sw, sIdx) => (
                              <View key={sIdx} style={styles.toolPill}>
                                <Text style={styles.toolPillText}>{sw}</Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>
                    </View>
                  ))
                : bundle.coursesIncluded.map((cName, idx) => (
                    <View key={idx} style={styles.courseSimpleCard}>
                      <View style={styles.simpleStepBadge}>
                        <Text style={styles.simpleStepText}>{idx + 1}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.simpleCourseTitle}>{cName}</Text>
                        <Text style={styles.simpleCourseSub}>Full Cohort Access Included</Text>
                      </View>
                    </View>
                  ))}
            </View>
          </View>

          {/* Career Outcomes */}
          {bundle.careerOutcomes && bundle.careerOutcomes.length > 0 && (
            <View style={styles.outcomesSection}>
              <View style={styles.sectionHeaderRow}>
                <Award color={colors.primary.DEFAULT} size={18} />
                <Text style={styles.sectionTitle}>What You Will Achieve</Text>
              </View>

              <View style={styles.outcomesGrid}>
                {bundle.careerOutcomes.map((outcome, oIdx) => (
                  <View key={oIdx} style={styles.outcomeItem}>
                    <CheckCircle2 color={colors.primary.DEFAULT} size={15} />
                    <Text style={styles.outcomeItemText}>{outcome}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Trust and Policy Banner */}
          <View style={styles.trustBanner}>
            <Shield color="#0284c7" size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.trustTitle}>Student Guarantee</Text>
              <Text style={styles.trustSub}>
                Verified certificate issued for every completed course in this bundle. Protected by our money-back guarantee prior to Session 2.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Bottom Action Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.shareBottomBtn}
            onPress={handleShare}
            activeOpacity={0.8}
          >
            <Share2 color={colors.secondary.DEFAULT} size={18} />
            <Text style={styles.shareBottomText}>Share</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.enrollBottomBtn}
            onPress={handleEnroll}
            activeOpacity={0.85}
          >
            <Zap color={colors.neutral.white} size={16} />
            <Text style={styles.enrollBottomText}>Enroll in Full Bundle</Text>
            <ChevronRight color={colors.neutral.white} size={18} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    backgroundColor: colors.neutral.white,
  },
  closeButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.neutral.gray800,
    flex: 1,
    textAlign: "center",
    marginHorizontal: 12,
  },
  shareButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#eff6ff",
  },
  contentScroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  pathBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#dcfce7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pathBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#166534",
    textTransform: "uppercase",
  },
  discountBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#bbf7d0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  discountBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#14532d",
    textTransform: "uppercase",
  },
  bundleTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.neutral.gray900,
    lineHeight: 30,
    marginBottom: 6,
  },
  bundleTagline: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.secondary.DEFAULT,
    marginBottom: 10,
  },
  bundleDesc: {
    fontSize: 14,
    color: colors.neutral.gray600,
    lineHeight: 22,
    marginBottom: 20,
  },
  pricingCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  pricingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pricingLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.neutral.gray400,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  priceValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  bundlePriceText: {
    fontSize: 26,
    fontWeight: "900",
    color: colors.secondary.DEFAULT,
  },
  originalPriceText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.neutral.gray400,
    textDecorationLine: "line-through",
  },
  priceUsdText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 4,
    fontWeight: "500",
  },
  savingsBox: {
    backgroundColor: "#eff6ff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  savingsTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.secondary.DEFAULT,
  },
  savingsSub: {
    fontSize: 10,
    fontWeight: "600",
    color: "#60a5fa",
    textTransform: "uppercase",
  },
  hardwareCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#eff6ff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    marginBottom: 24,
  },
  hardwareCardSelected: {
    borderColor: colors.secondary.DEFAULT,
    backgroundColor: "#dbeafe",
  },
  hardwareCheckbox: {
    width: 22,
    height: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxInner: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#93c5fd",
    backgroundColor: colors.neutral.white,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxInnerActive: {
    borderColor: colors.secondary.DEFAULT,
  },
  hardwareTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hardwareTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.neutral.gray900,
  },
  hardwareSubtitle: {
    fontSize: 11,
    color: "#3b82f6",
    fontWeight: "500",
    marginTop: 2,
  },
  curriculumSection: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.neutral.gray900,
  },
  sectionSub: {
    fontSize: 12,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 16,
  },
  coursesList: {
    gap: 12,
  },
  courseItemCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  courseItemTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  stepBadge: {
    backgroundColor: "#eff6ff",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  stepBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.secondary.DEFAULT,
    textTransform: "uppercase",
  },
  courseItemLevel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.neutral.gray500,
  },
  courseItemTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  courseItemDesc: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 18,
    marginBottom: 10,
  },
  courseItemMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 10,
  },
  metaCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaColText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    fontWeight: "600",
  },
  toolsRow: {
    flexDirection: "row",
    gap: 4,
  },
  toolPill: {
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  toolPillText: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.neutral.gray600,
  },
  courseSimpleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.neutral.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  simpleStepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    alignItems: "center",
  },
  simpleStepText: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.secondary.DEFAULT,
  },
  simpleCourseTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.neutral.gray900,
  },
  simpleCourseSub: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  outcomesSection: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 20,
  },
  outcomesGrid: {
    gap: 10,
    marginTop: 12,
  },
  outcomeItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  outcomeItemText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray800,
    flex: 1,
  },
  trustBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#f0f9ff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  trustTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0369a1",
    marginBottom: 2,
  },
  trustSub: {
    fontSize: 11,
    color: "#0284c7",
    lineHeight: 16,
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.neutral.white,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  shareBottomBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
  },
  shareBottomText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.secondary.DEFAULT,
  },
  enrollBottomBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: colors.secondary.DEFAULT,
  },
  enrollBottomText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.neutral.white,
  },
});
