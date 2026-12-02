import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { colors } from "@bravework/theme";
import { useAuth } from "../../context/auth";
import {
  ACADEMY_COURSES_CATALOG,
  ACADEMY_CAREER_TRACKS,
  ACADEMY_LEARNING_FORMATS,
  ACADEMY_SCHEDULE_OPTIONS,
  ACADEMY_PAYMENT_OPTIONS,
  TUITION_PRESETS_BY_CURRENCY,
  AcademyCourseDefinition,
  AcademyCareerTrack,
  AcademyIconName,
} from "../../utils/academyData";
import {
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  Send,
  Sparkles,
  GraduationCap,
  Gamepad2,
  Tv,
  Bot,
  Layers,
  Code,
  BookOpen,
  Calendar,
  DollarSign,
  User,
  Mail,
  Phone,
  Link2,
  Award,
  Zap,
} from "lucide-react-native";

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

interface AcademyWizardModalProps {
  visible: boolean;
  onClose: () => void;
  initialCourseId?: string | null;
  initialFormatId?: string | null;
  initialTrackId?: string | null;
  coursesCatalog?: AcademyCourseDefinition[];
  careerTracks?: AcademyCareerTrack[];
  onSuccess?: () => void;
}

type WizardStage = 1 | 2 | 3;

export const AcademyWizardModal: React.FC<AcademyWizardModalProps> = ({
  visible,
  onClose,
  initialCourseId,
  initialFormatId,
  initialTrackId,
  coursesCatalog = ACADEMY_COURSES_CATALOG,
  careerTracks = ACADEMY_CAREER_TRACKS,
  onSuccess,
}) => {
  const { user, apiClient } = useAuth();

  const activeCourses = coursesCatalog.length > 0 ? coursesCatalog : ACADEMY_COURSES_CATALOG;
  const activeTracks = careerTracks.length > 0 ? careerTracks : ACADEMY_CAREER_TRACKS;

  const [currentStage, setCurrentStage] = useState<WizardStage>(1);
  const [enrollmentType, setEnrollmentType] = useState<"course" | "track">(
    initialTrackId ? "track" : "course"
  );
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    initialCourseId || activeCourses[0].id
  );
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    initialTrackId || activeTracks[0].id
  );
  const [selectedFormatId, setSelectedFormatId] = useState<string>(
    initialFormatId || ACADEMY_LEARNING_FORMATS[0].id
  );
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("");

  // Schedule & Financials
  const [schedule, setSchedule] = useState<string>(ACADEMY_SCHEDULE_OPTIONS[0].label);
  const [currency, setCurrency] = useState<string>("NGN");
  const [paymentOption, setPaymentOption] = useState<string>(ACADEMY_PAYMENT_OPTIONS[0].label);
  const [experienceLevel, setExperienceLevel] = useState<string>("Beginner");
  const [softwareExperience, setSoftwareExperience] = useState<string>("");

  // Student Profile & Statement
  const [goalsStatement, setGoalsStatement] = useState<string>("");
  const [portfolioUrl, setPortfolioUrl] = useState<string>("");
  const [studentName, setStudentName] = useState<string>("");
  const [studentEmail, setStudentEmail] = useState<string>("");
  const [studentPhone, setStudentPhone] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [rates, setRates] = useState<Record<string, number>>({ USD: 1, NGN: 1500 });

  // Sync initial values when modal opens
  useEffect(() => {
    if (visible) {
      if (initialTrackId) {
        setEnrollmentType("track");
        setSelectedTrackId(initialTrackId);
      } else if (initialCourseId) {
        setEnrollmentType("course");
        setSelectedCourseId(initialCourseId);
      }

      if (initialFormatId) {
        setSelectedFormatId(initialFormatId);
      }

      if (user) {
        setStudentName(user.name || user.fullName || `${user.first_name || ""} ${user.last_name || ""}`.trim());
        setStudentEmail(user.email || "");
        setStudentPhone(user.phone || "");
      }

      // Fetch live exchange rates
      apiClient
        .getExchangeRates()
        .then((res) => {
          if (res && res.rates) {
            setRates(res.rates);
          }
        })
        .catch((err) => {
          console.warn("[AcademyWizard] Could not fetch live exchange rates:", err.message);
        });
    }
  }, [visible, initialCourseId, initialTrackId, initialFormatId, user]);

  const activeCourse: AcademyCourseDefinition =
    activeCourses.find((c) => c.id === selectedCourseId) || activeCourses[0];

  const activeTrack =
    activeTracks.find((t) => t.id === selectedTrackId) || activeTracks[0];

  const activeFormat =
    ACADEMY_LEARNING_FORMATS.find((f) => f.id === selectedFormatId) || ACADEMY_LEARNING_FORMATS[0];

  const getEffectiveTuition = (): string => {
    if (enrollmentType === "track") {
      if (currency === "USD") return activeTrack.bundlePriceUSD;
      if (currency === "GBP") return "£75";
      if (currency === "EUR") return "€88";
      return activeTrack.bundlePrice;
    }

    if (currency === "USD") return activeCourse.priceUSD;
    if (currency === "GBP") return "£36";
    if (currency === "EUR") return "€42";
    return activeCourse.price;
  };

  const getActiveTitle = (): string => {
    return enrollmentType === "track" ? activeTrack.title : activeCourse.title;
  };

  const handleNext = () => {
    if (currentStage === 1) {
      setCurrentStage(2);
    } else if (currentStage === 2) {
      setCurrentStage(3);
    }
  };

  const handleBack = () => {
    if (currentStage === 2) setCurrentStage(1);
    if (currentStage === 3) setCurrentStage(2);
  };

  const handleSubmit = async () => {
    const emailToUse = studentEmail.trim() || user?.email;
    const nameToUse = studentName.trim() || user?.name || user?.fullName || "Prospective Student";

    if (!emailToUse) {
      Alert.alert("Email Required", "Please provide a valid email address so our admissions team can send your syllabus and onboarding credentials.");
      return;
    }

    const finalTuition = getEffectiveTuition();
    const finalSubject = `Academy Application: ${getActiveTitle()}`;

    const payload = {
      name: nameToUse,
      email: emailToUse,
      phone: studentPhone.trim() || undefined,
      subject: finalSubject,
      department: "Academy",
      message: `${goalsStatement.trim() || "Student application for upcoming cohort."}\n\nPortfolio/Links: ${portfolioUrl || "None provided"}\nSoftware Background: ${softwareExperience || "None provided"}`,
      wizardData: {
        courseTitle: getActiveTitle(),
        learningFormat: activeFormat.title,
        schedule: schedule,
        tuitionAmount: finalTuition,
        tuitionCurrency: currency,
        paymentOption: paymentOption,
        experienceLevel: experienceLevel,
        softwareExperience: softwareExperience.trim() || undefined,
        goalsStatement: goalsStatement.trim() || undefined,
        portfolioUrl: portfolioUrl.trim() || undefined,
      },
    };

    setIsSubmitting(true);
    try {
      await apiClient.submitAcademyApplication(payload);
      setIsSubmitting(false);

      Alert.alert(
        "Application Received",
        `Congratulations ${nameToUse}! Your application for "${getActiveTitle()}" (${activeFormat.title}) has been submitted. Our admissions advisors will review your submission and email your onboarding details within 24 hours.`,
        [
          {
            text: "Done",
            onPress: () => {
              onClose();
              if (onSuccess) onSuccess();
            },
          },
        ]
      );
    } catch (err: any) {
      setIsSubmitting(false);
      console.error("Failed to submit academy application:", err);
      Alert.alert("Submission Failed", err.message || "Failed to submit application. Please try again.");
    }
  };

  const renderStage1 = () => (
    <View style={styles.stageContent}>
      <Text style={styles.stageTitle}>1 of 3: Program & Format</Text>
      <Text style={styles.stageSubtitle}>
        Select whether you want to enroll in an individual course or a multi-course path bundle.
      </Text>

      {/* Program Type Switcher */}
      <View style={styles.segmentRow}>
        <TouchableOpacity
          style={[styles.segmentTab, enrollmentType === "course" && styles.segmentTabActive]}
          onPress={() => setEnrollmentType("course")}
        >
          <BookOpen
            color={enrollmentType === "course" ? colors.secondary.DEFAULT : colors.neutral.gray500}
            size={16}
          />
          <Text
            style={[
              styles.segmentTabText,
              enrollmentType === "course" && styles.segmentTabTextActive,
            ]}
          >
            Individual Course
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentTab, enrollmentType === "track" && styles.segmentTabActive]}
          onPress={() => setEnrollmentType("track")}
        >
          <Layers
            color={enrollmentType === "track" ? colors.secondary.DEFAULT : colors.neutral.gray500}
            size={16}
          />
          <Text
            style={[
              styles.segmentTabText,
              enrollmentType === "track" && styles.segmentTabTextActive,
            ]}
          >
            Course Bundle
          </Text>
        </TouchableOpacity>
      </View>

      {/* Selection Grid */}
      {enrollmentType === "course" ? (
        <View style={styles.optionList}>
          <Text style={styles.inputGroupLabel}>Select Course</Text>
          {activeCourses.map((course) => {
            const isSelected = course.id === selectedCourseId;
            const IconComp = getAcademyIcon(course.iconName);
            return (
              <TouchableOpacity
                key={course.id}
                style={[styles.optionCard, isSelected && styles.optionCardActive]}
                onPress={() => setSelectedCourseId(course.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.optionIconWrapper, isSelected && styles.optionIconWrapperActive]}>
                  <IconComp
                    color={isSelected ? colors.neutral.white : colors.primary.DEFAULT}
                    size={20}
                  />
                </View>
                <View style={styles.optionTextCol}>
                  <View style={styles.optionBadgeRow}>
                    <Text style={styles.optionCategoryText}>{course.category}</Text>
                    <Text style={styles.optionLevelBadge}>{course.level}</Text>
                  </View>
                  <Text style={[styles.optionTitle, isSelected && styles.optionTitleActive]}>
                    {course.title}
                  </Text>
                  <Text style={styles.optionPriceText}>
                    Tuition: {currency === "USD" ? course.priceUSD : course.price} ({course.duration})
                  </Text>
                </View>
                {isSelected && <Check color={colors.primary.DEFAULT} size={20} />}
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <View style={styles.optionList}>
          <Text style={styles.inputGroupLabel}>Select Course Bundle</Text>
          {activeTracks.map((track) => {
            const isSelected = track.id === selectedTrackId;
            return (
              <TouchableOpacity
                key={track.id}
                style={[styles.optionCard, isSelected && styles.optionCardActive]}
                onPress={() => setSelectedTrackId(track.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.optionIconWrapper, isSelected && styles.optionIconWrapperActive]}>
                  <Award
                    color={isSelected ? colors.neutral.white : colors.primary.DEFAULT}
                    size={20}
                  />
                </View>
                <View style={styles.optionTextCol}>
                  <View style={styles.optionBadgeRow}>
                    <Text style={styles.optionDiscountBadge}>Save {track.discountPercentage}%</Text>
                  </View>
                  <Text style={[styles.optionTitle, isSelected && styles.optionTitleActive]}>
                    {track.title}
                  </Text>
                  <Text style={styles.optionPriceText}>
                    Bundle Tuition: {currency === "USD" ? track.bundlePriceUSD : track.bundlePrice}
                  </Text>
                </View>
                {isSelected && <Check color={colors.primary.DEFAULT} size={20} />}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Learning Formats */}
      <Text style={[styles.inputGroupLabel, { marginTop: 16 }]}>Learning Format</Text>
      <View style={styles.formatContainer}>
        {ACADEMY_LEARNING_FORMATS.map((fmt) => {
          const isSelected = selectedFormatId === fmt.id;
          return (
            <TouchableOpacity
              key={fmt.id}
              style={[styles.formatCard, isSelected && styles.formatCardActive]}
              onPress={() => setSelectedFormatId(fmt.id)}
              activeOpacity={0.8}
            >
              <View style={styles.formatHeaderRow}>
                <Text style={[styles.formatTitle, isSelected && styles.formatTitleActive]}>
                  {fmt.title}
                </Text>
                <View style={styles.formatBadge}>
                  <Text style={styles.formatBadgeText}>{fmt.badge}</Text>
                </View>
              </View>
              <Text style={styles.formatDesc}>{fmt.description}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderStage2 = () => (
    <View style={styles.stageContent}>
      <Text style={styles.stageTitle}>2 of 3: Schedule & Tuition</Text>
      <Text style={styles.stageSubtitle}>
        Choose your cohort timing, preferred payment currency, and tuition option.
      </Text>

      {/* Cohort Schedule */}
      <Text style={styles.inputGroupLabel}>Cohort Schedule</Text>
      <View style={styles.timelineList}>
        {ACADEMY_SCHEDULE_OPTIONS.map((opt) => {
          const isSelected = schedule === opt.label;
          return (
            <TouchableOpacity
              key={opt.id}
              style={[styles.timelineCard, isSelected && styles.timelineCardActive]}
              onPress={() => setSchedule(opt.label)}
              activeOpacity={0.8}
            >
              <View style={styles.timelineTextCol}>
                <Text style={[styles.timelineLabel, isSelected && styles.timelineLabelActive]}>
                  {opt.label}
                </Text>
                <Text style={styles.timelineDesc}>{opt.description}</Text>
              </View>
              {isSelected && <Check color={colors.primary.DEFAULT} size={18} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Currency Switcher */}
      <Text style={[styles.inputGroupLabel, { marginTop: 14 }]}>Tuition Currency</Text>
      <View style={styles.currencyToggleRow}>
        {["NGN", "USD", "GBP", "EUR"].map((curr) => {
          const isSelected = currency === curr;
          return (
            <TouchableOpacity
              key={curr}
              style={[styles.currencyBtn, isSelected && styles.currencyBtnActive]}
              onPress={() => setCurrency(curr)}
            >
              <Text style={[styles.currencyBtnText, isSelected && styles.currencyBtnTextActive]}>
                {curr}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Payment Options */}
      <Text style={[styles.inputGroupLabel, { marginTop: 14 }]}>Payment & Aid Option</Text>
      <View style={styles.paymentOptionsList}>
        {ACADEMY_PAYMENT_OPTIONS.map((opt) => {
          const isSelected = paymentOption === opt.label;
          return (
            <TouchableOpacity
              key={opt.id}
              style={[styles.paymentCard, isSelected && styles.paymentCardActive]}
              onPress={() => setPaymentOption(opt.label)}
              activeOpacity={0.8}
            >
              <View style={styles.paymentTextCol}>
                <Text style={[styles.paymentLabel, isSelected && styles.paymentLabelActive]}>
                  {opt.label}
                </Text>
                <Text style={styles.paymentDesc}>{opt.description}</Text>
              </View>
              {isSelected && <Check color={colors.primary.DEFAULT} size={18} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Experience Level */}
      <Text style={[styles.inputGroupLabel, { marginTop: 14 }]}>Current Experience Level</Text>
      <View style={styles.chipsContainer}>
        {["Beginner", "Intermediate", "Advance"].map((lvl) => {
          const isSelected = experienceLevel === lvl;
          return (
            <TouchableOpacity
              key={lvl}
              style={[styles.chipBtn, isSelected && styles.chipBtnActive]}
              onPress={() => setExperienceLevel(lvl)}
            >
              <Text style={[styles.chipBtnText, isSelected && styles.chipBtnTextActive]}>
                {lvl}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Software Familiarity */}
      <View style={[styles.inputGroup, { marginTop: 12 }]}>
        <Text style={styles.inputGroupLabel}>Software / Tools You Have Used (Optional)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. Blender, Photoshop, Unreal Engine, JavaScript..."
          placeholderTextColor={colors.neutral.gray500}
          value={softwareExperience}
          onChangeText={setSoftwareExperience}
        />
      </View>
    </View>
  );

  const renderStage3 = () => (
    <View style={styles.stageContent}>
      <Text style={styles.stageTitle}>3 of 3: Student Information & Goals</Text>
      <Text style={styles.stageSubtitle}>
        Provide your details and learning statement to complete your enrollment application.
      </Text>

      {/* Application Summary Box */}
      <View style={styles.summaryBox}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Selected Track:</Text>
          <Text style={styles.summaryVal} numberOfLines={1}>
            {getActiveTitle()}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Learning Format:</Text>
          <Text style={styles.summaryVal}>{activeFormat.title}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Schedule:</Text>
          <Text style={styles.summaryVal}>{schedule}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Tuition Fee:</Text>
          <Text style={styles.summaryVal}>{getEffectiveTuition()}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Payment Plan:</Text>
          <Text style={styles.summaryVal}>{paymentOption}</Text>
        </View>
      </View>

      {/* Goals Statement */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputGroupLabel}>Statement of Purpose / Learning Goals *</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="What do you hope to achieve with this program? Tell us about your creative background or target industry role..."
          placeholderTextColor={colors.neutral.gray500}
          multiline
          numberOfLines={4}
          value={goalsStatement}
          onChangeText={setGoalsStatement}
        />
      </View>

      {/* Portfolio URL */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputGroupLabel}>Portfolio / ArtStation / GitHub Link (Optional)</Text>
        <View style={styles.iconInputRow}>
          <Link2 color={colors.neutral.gray500} size={18} style={styles.inputLeadingIcon} />
          <TextInput
            style={[styles.textInput, styles.iconInput]}
            placeholder="https://artstation.com/... or https://github.com/..."
            placeholderTextColor={colors.neutral.gray500}
            value={portfolioUrl}
            onChangeText={setPortfolioUrl}
            autoCapitalize="none"
          />
        </View>
      </View>

      {/* Student Contact Info */}
      <Text style={[styles.inputGroupLabel, { marginTop: 8 }]}>Student Contact Information</Text>

      <View style={styles.inputGroup}>
        <View style={styles.iconInputRow}>
          <User color={colors.neutral.gray500} size={18} style={styles.inputLeadingIcon} />
          <TextInput
            style={[styles.textInput, styles.iconInput]}
            placeholder="Student Full Name *"
            placeholderTextColor={colors.neutral.gray500}
            value={studentName}
            onChangeText={setStudentName}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <View style={styles.iconInputRow}>
          <Mail color={colors.neutral.gray500} size={18} style={styles.inputLeadingIcon} />
          <TextInput
            style={[styles.textInput, styles.iconInput]}
            placeholder="Student Email Address *"
            placeholderTextColor={colors.neutral.gray500}
            keyboardType="email-address"
            autoCapitalize="none"
            value={studentEmail}
            onChangeText={setStudentEmail}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <View style={styles.iconInputRow}>
          <Phone color={colors.neutral.gray500} size={18} style={styles.inputLeadingIcon} />
          <TextInput
            style={[styles.textInput, styles.iconInput]}
            placeholder="Phone / WhatsApp Number (Optional)"
            placeholderTextColor={colors.neutral.gray500}
            keyboardType="phone-pad"
            value={studentPhone}
            onChangeText={setStudentPhone}
          />
        </View>
      </View>
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalHeaderTitle}>Enroll in Bravework Academy</Text>
              <Text style={styles.modalHeaderSub}>Industry-Grade Creator Training</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <X color={colors.neutral.gray500} size={20} />
            </TouchableOpacity>
          </View>

          {/* Stepper Indicator */}
          <View style={styles.stepperBar}>
            {[1, 2, 3].map((stage) => {
              const isCurrent = currentStage === stage;
              const isComplete = currentStage > stage;
              return (
                <View key={stage} style={styles.stepIndicatorWrapper}>
                  <View
                    style={[
                      styles.stepCircle,
                      isCurrent && styles.stepCircleActive,
                      isComplete && styles.stepCircleComplete,
                    ]}
                  >
                    {isComplete ? (
                      <Check color={colors.neutral.white} size={14} />
                    ) : (
                      <Text
                        style={[
                          styles.stepNumberText,
                          isCurrent && styles.stepNumberTextActive,
                        ]}
                      >
                        {stage}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabelText,
                      isCurrent && styles.stepLabelTextActive,
                      isComplete && styles.stepLabelTextComplete,
                    ]}
                  >
                    {stage === 1 ? "Program" : stage === 2 ? "Schedule" : "Student"}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Scrollable Stage Content */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {currentStage === 1 && renderStage1()}
            {currentStage === 2 && renderStage2()}
            {currentStage === 3 && renderStage3()}
          </ScrollView>

          {/* Action Footer */}
          <View style={styles.modalFooter}>
            {currentStage > 1 ? (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={handleBack}
                disabled={isSubmitting}
              >
                <ChevronLeft color={colors.secondary.DEFAULT} size={18} />
                <Text style={styles.backBtnText}>Back</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={onClose}
                disabled={isSubmitting}
              >
                <Text style={styles.backBtnText}>Cancel</Text>
              </TouchableOpacity>
            )}

            {currentStage < 3 ? (
              <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
                <Text style={styles.nextBtnText}>Continue</Text>
                <ChevronRight color={colors.neutral.white} size={18} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.nextBtn, styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.neutral.white} size="small" />
                ) : (
                  <>
                    <Send color={colors.neutral.white} size={16} />
                    <Text style={styles.nextBtnText}>Submit Application</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "92%",
    minHeight: "75%",
    display: "flex",
    flexDirection: "column",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  modalHeaderSub: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
  },
  stepperBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: colors.neutral.gray50,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
  },
  stepIndicatorWrapper: {
    alignItems: "center",
    gap: 4,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.neutral.gray200,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  stepCircleComplete: {
    backgroundColor: colors.secondary.DEFAULT,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray500,
  },
  stepNumberTextActive: {
    color: colors.neutral.white,
  },
  stepLabelText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    fontWeight: "500",
  },
  stepLabelTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  stepLabelTextComplete: {
    color: colors.secondary.DEFAULT,
    fontWeight: "600",
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 30,
  },
  stageContent: {
    gap: 6,
  },
  stageTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  stageSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray700,
    lineHeight: 18,
    marginBottom: 14,
  },
  segmentRow: {
    flexDirection: "row",
    backgroundColor: colors.neutral.gray100,
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
  },
  segmentTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  segmentTabActive: {
    backgroundColor: colors.neutral.white,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray500,
  },
  segmentTabTextActive: {
    color: colors.secondary.DEFAULT,
    fontWeight: "bold",
  },
  inputGroupLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  optionList: {
    gap: 8,
    marginBottom: 14,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray200,
    gap: 12,
  },
  optionCardActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: "#f0fdf4",
  },
  optionIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  optionIconWrapperActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  optionTextCol: {
    flex: 1,
  },
  optionBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  optionCategoryText: {
    fontSize: 10,
    color: colors.neutral.gray500,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  optionLevelBadge: {
    fontSize: 10,
    color: colors.tertiary.DEFAULT,
    backgroundColor: "#fff7ed",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    fontWeight: "bold",
  },
  optionDiscountBadge: {
    fontSize: 10,
    color: "#15803d",
    backgroundColor: "#dcfce7",
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    fontWeight: "bold",
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  optionTitleActive: {
    color: colors.secondary.DEFAULT,
  },
  optionPriceText: {
    fontSize: 12,
    color: colors.primary.DEFAULT,
    fontWeight: "600",
  },
  formatContainer: {
    gap: 8,
    marginBottom: 12,
  },
  formatCard: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray200,
  },
  formatCardActive: {
    borderColor: colors.secondary.DEFAULT,
    backgroundColor: "#f8fafc",
  },
  formatHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  formatTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  formatTitleActive: {
    color: colors.secondary.DEFAULT,
  },
  formatBadge: {
    backgroundColor: colors.neutral.gray200,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  formatBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  formatDesc: {
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 16,
  },
  timelineList: {
    gap: 8,
    marginBottom: 10,
  },
  timelineCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray200,
  },
  timelineCardActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: "#f0fdf4",
  },
  timelineTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  timelineLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  timelineLabelActive: {
    color: colors.secondary.DEFAULT,
  },
  timelineDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  currencyToggleRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  currencyBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  currencyBtnActive: {
    backgroundColor: colors.secondary.DEFAULT,
    borderColor: colors.secondary.DEFAULT,
  },
  currencyBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  currencyBtnTextActive: {
    color: colors.neutral.white,
  },
  paymentOptionsList: {
    gap: 8,
    marginBottom: 10,
  },
  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray200,
  },
  paymentCardActive: {
    borderColor: colors.secondary.DEFAULT,
    backgroundColor: "#f8fafc",
  },
  paymentTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  paymentLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  paymentLabelActive: {
    color: colors.secondary.DEFAULT,
  },
  paymentDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  chipsContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  chipBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  chipBtnActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  chipBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  chipBtnTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  summaryBox: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 14,
    gap: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryKey: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray500,
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    maxWidth: "65%",
    textAlign: "right",
  },
  inputGroup: {
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  textArea: {
    height: 85,
    textAlignVertical: "top",
  },
  iconInputRow: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  inputLeadingIcon: {
    position: "absolute",
    left: 12,
    zIndex: 1,
  },
  iconInput: {
    flex: 1,
    paddingLeft: 38,
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
    backgroundColor: colors.neutral.white,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: colors.primary.DEFAULT,
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  submitBtn: {
    backgroundColor: colors.secondary.DEFAULT,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
});
