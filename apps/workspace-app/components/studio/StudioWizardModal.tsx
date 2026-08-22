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
  STUDIO_SERVICES_CATALOG,
  STUDIO_TIMELINE_OPTIONS,
  BUDGET_PRESETS_BY_CURRENCY,
  StudioServiceDefinition,
  StudioIconName,
} from "../../utils/studioData";
import {
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  Send,
  Sparkles,
  Smartphone,
  Bot,
  Palette,
  Tv,
  Gamepad2,
  Calendar,
  DollarSign,
  FileText,
  User,
  Mail,
  Phone,
  Link2,
} from "lucide-react-native";

const getStudioIcon = (name: StudioIconName) => {
  switch (name) {
    case "Sparkles":
      return Sparkles;
    case "Smartphone":
      return Smartphone;
    case "Bot":
      return Bot;
    case "Palette":
      return Palette;
    case "Tv":
      return Tv;
    case "Gamepad2":
      return Gamepad2;
    default:
      return Sparkles;
  }
};

interface StudioWizardModalProps {
  visible: boolean;
  onClose: () => void;
  initialServiceId?: string | null;
  initialBrief?: string;
  initialBudget?: string;
  onSuccess?: () => void;
}

type WizardStage = 1 | 2 | 3;

export const StudioWizardModal: React.FC<StudioWizardModalProps> = ({
  visible,
  onClose,
  initialServiceId,
  initialBrief = "",
  initialBudget = "",
  onSuccess,
}) => {
  const { user, apiClient, promptAuthWithIntent } = useAuth();

  const [currentStage, setCurrentStage] = useState<WizardStage>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId || STUDIO_SERVICES_CATALOG[0].id
  );
  const [selectedScope, setSelectedScope] = useState<string>("");

  // Budget & Currency
  const [currency, setCurrency] = useState<string>("NGN");
  const [selectedBudgetPreset, setSelectedBudgetPreset] = useState<string>("");
  const [customMinBudget, setCustomMinBudget] = useState<string>("");
  const [customMaxBudget, setCustomMaxBudget] = useState<string>("");
  const [timeline, setTimeline] = useState<string>(STUDIO_TIMELINE_OPTIONS[1].label);

  // Brief & Contact
  const [description, setDescription] = useState<string>(initialBrief);
  const [requirements, setRequirements] = useState<string>("");
  const [referenceUrl, setReferenceUrl] = useState<string>("");

  // Contact Info
  const [clientName, setClientName] = useState<string>("");
  const [clientEmail, setClientEmail] = useState<string>("");
  const [clientPhone, setClientPhone] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [rates, setRates] = useState<Record<string, number>>({ USD: 1, NGN: 1500 });

  // Sync initial values when opened
  useEffect(() => {
    if (visible) {
      if (initialServiceId) {
        setSelectedServiceId(initialServiceId);
        const service = STUDIO_SERVICES_CATALOG.find((s) => s.id === initialServiceId);
        if (service && service.subServices.length > 0) {
          setSelectedScope(service.subServices[0].name);
        }
      }
      if (initialBrief) {
        setDescription(initialBrief);
      }
      if (initialBudget) {
        setSelectedBudgetPreset(initialBudget);
      }

      if (user) {
        setClientName(user.name || user.fullName || `${user.first_name || ""} ${user.last_name || ""}`.trim());
        setClientEmail(user.email || "");
        setClientPhone(user.phone || "");
      }

      // Fetch live exchange rates from backend
      apiClient
        .getExchangeRates()
        .then((res) => {
          if (res && res.rates) {
            setRates(res.rates);
          }
        })
        .catch((err) => {
          console.warn("[StudioWizard] Could not fetch live exchange rates:", err.message);
        });
    }
  }, [visible, initialServiceId, initialBrief, initialBudget, user]);

  const activeService: StudioServiceDefinition =
    STUDIO_SERVICES_CATALOG.find((s) => s.id === selectedServiceId) || STUDIO_SERVICES_CATALOG[0];

  const handleSelectService = (service: StudioServiceDefinition) => {
    setSelectedServiceId(service.id);
    if (service.subServices.length > 0) {
      setSelectedScope(service.subServices[0].name);
    } else {
      setSelectedScope("");
    }
  };

  const getEffectiveBudgetAmount = (): string => {
    if (customMinBudget.trim() && customMaxBudget.trim()) {
      return `${customMinBudget.trim()}-${customMaxBudget.trim()}`;
    }
    if (selectedBudgetPreset) {
      return selectedBudgetPreset;
    }
    return activeService.startingPrice;
  };

  const handleNext = () => {
    if (currentStage === 1) {
      if (!selectedScope && activeService.subServices.length > 0) {
        setSelectedScope(activeService.subServices[0].name);
      }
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
    if (!description.trim()) {
      Alert.alert("Brief Required", "Please provide a brief overview describing your project vision.");
      return;
    }

    const emailToUse = clientEmail.trim() || user?.email;
    const nameToUse = clientName.trim() || user?.name || user?.fullName || "Prospective Client";

    if (!emailToUse) {
      Alert.alert("Email Required", "Please provide an email address so our team can send your custom proposal.");
      return;
    }

    const finalBudget = getEffectiveBudgetAmount();

    const payload = {
      name: nameToUse,
      email: emailToUse,
      phone: clientPhone.trim() || undefined,
      subject: `Order For ${activeService.title}`,
      department: "Studio",
      message: `${description}\n\nReference Links: ${referenceUrl || "None provided"}`,
      wizardData: {
        category: activeService.title,
        scope: selectedScope || activeService.title,
        description: description.trim(),
        minBudget: customMinBudget || undefined,
        maxBudget: customMaxBudget || undefined,
        budgetAmount: finalBudget,
        budgetCurrency: currency,
        timeline: timeline,
        requirements: requirements.trim() || undefined,
        fileUrl: referenceUrl.trim() || undefined,
        fileName: referenceUrl.trim() ? "Reference Link" : undefined,
      },
    };

    setIsSubmitting(true);
    try {
      await apiClient.submitStudioInquiry(payload);
      setIsSubmitting(false);

      Alert.alert(
        "Project Proposal Request Received",
        "Your project brief has been submitted successfully. Our creative studio directors will review the scope and reach out with a detailed proposal.",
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
      console.error("Failed to submit studio inquiry:", err);
      Alert.alert("Submission Failed", err.message || "Failed to submit project inquiry. Please try again.");
    }
  };

  const renderStage1 = () => (
    <View style={styles.stageContent}>
      <Text style={styles.stageTitle}>1 of 3: Discipline & Scope</Text>
      <Text style={styles.stageSubtitle}>
        Select the creative discipline and specific deliverable scope for your project.
      </Text>

      <Text style={styles.inputGroupLabel}>Creative Discipline</Text>
      <View style={styles.serviceGrid}>
        {STUDIO_SERVICES_CATALOG.map((service) => {
          const isSelected = service.id === selectedServiceId;
          const IconComp = getStudioIcon(service.iconName);
          return (
            <TouchableOpacity
              key={service.id}
              style={[styles.serviceOptionCard, isSelected && styles.serviceOptionCardActive]}
              onPress={() => handleSelectService(service)}
              activeOpacity={0.8}
            >
              <View style={[styles.serviceOptionIcon, isSelected && styles.serviceOptionIconActive]}>
                <IconComp color={isSelected ? colors.neutral.white : colors.primary.DEFAULT} size={20} />
              </View>
              <View style={styles.serviceOptionTextCol}>
                <Text style={[styles.serviceOptionTitle, isSelected && styles.serviceOptionTitleActive]}>
                  {service.title}
                </Text>
                <Text style={styles.serviceOptionPrice}>
                  From {currency === "USD" ? service.startingPriceUSD : service.startingPrice}
                </Text>
              </View>
              {isSelected && <Check color={colors.primary.DEFAULT} size={18} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {activeService.subServices && activeService.subServices.length > 0 && (
        <View style={styles.scopeSection}>
          <Text style={styles.inputGroupLabel}>Specific Deliverable Scope</Text>
          <View style={styles.chipsContainer}>
            {activeService.subServices.map((sub, idx) => {
              const isSelected = selectedScope === sub.name;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.scopeChip, isSelected && styles.scopeChipActive]}
                  onPress={() => setSelectedScope(sub.name)}
                >
                  <Text style={[styles.scopeChipText, isSelected && styles.scopeChipTextActive]}>
                    {sub.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );

  const renderStage2 = () => {
    const budgetPresets = BUDGET_PRESETS_BY_CURRENCY[currency] || BUDGET_PRESETS_BY_CURRENCY.NGN;

    return (
      <View style={styles.stageContent}>
        <Text style={styles.stageTitle}>2 of 3: Budget & Timeline</Text>
        <Text style={styles.stageSubtitle}>
          Set your estimated budget range and target delivery expectations.
        </Text>

        {/* Currency Switcher */}
        <Text style={styles.inputGroupLabel}>Preferred Currency</Text>
        <View style={styles.currencyToggleRow}>
          {["NGN", "USD", "GBP", "EUR"].map((curr) => {
            const isSelected = currency === curr;
            return (
              <TouchableOpacity
                key={curr}
                style={[styles.currencyBtn, isSelected && styles.currencyBtnActive]}
                onPress={() => {
                  setCurrency(curr);
                  setSelectedBudgetPreset("");
                }}
              >
                <Text style={[styles.currencyBtnText, isSelected && styles.currencyBtnTextActive]}>
                  {curr}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Preset Budget Chips */}
        <Text style={styles.inputGroupLabel}>Estimated Budget Range</Text>
        <View style={styles.chipsContainer}>
          {budgetPresets.map((preset, idx) => {
            const isSelected = selectedBudgetPreset === preset && !customMinBudget;
            return (
              <TouchableOpacity
                key={idx}
                style={[styles.budgetChip, isSelected && styles.budgetChipActive]}
                onPress={() => {
                  setSelectedBudgetPreset(preset);
                  setCustomMinBudget("");
                  setCustomMaxBudget("");
                }}
              >
                <Text style={[styles.budgetChipText, isSelected && styles.budgetChipTextActive]}>
                  {preset}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Custom Min/Max Input */}
        <Text style={[styles.inputGroupLabel, { marginTop: 8 }]}>Or Custom Budget ({currency})</Text>
        <View style={styles.customBudgetRow}>
          <TextInput
            style={[styles.textInput, styles.budgetInput]}
            placeholder="Min Amount"
            placeholderTextColor={colors.neutral.gray400}
            keyboardType="numeric"
            value={customMinBudget}
            onChangeText={(val) => {
              setCustomMinBudget(val);
              setSelectedBudgetPreset("");
            }}
          />
          <Text style={styles.budgetSeparator}>to</Text>
          <TextInput
            style={[styles.textInput, styles.budgetInput]}
            placeholder="Max Amount"
            placeholderTextColor={colors.neutral.gray400}
            keyboardType="numeric"
            value={customMaxBudget}
            onChangeText={(val) => {
              setCustomMaxBudget(val);
              setSelectedBudgetPreset("");
            }}
          />
        </View>

        {/* Timeline Options */}
        <Text style={[styles.inputGroupLabel, { marginTop: 12 }]}>Target Timeline</Text>
        <View style={styles.timelineList}>
          {STUDIO_TIMELINE_OPTIONS.map((opt) => {
            const isSelected = timeline === opt.label;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[styles.timelineCard, isSelected && styles.timelineCardActive]}
                onPress={() => setTimeline(opt.label)}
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
      </View>
    );
  };

  const renderStage3 = () => (
    <View style={styles.stageContent}>
      <Text style={styles.stageTitle}>3 of 3: Project Vision & Submit</Text>
      <Text style={styles.stageSubtitle}>
        Detail your project goals and provide contact details for your custom proposal.
      </Text>

      {/* Brief Summary Box */}
      <View style={styles.summaryBox}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Service:</Text>
          <Text style={styles.summaryVal}>{activeService.title}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Scope:</Text>
          <Text style={styles.summaryVal}>{selectedScope || "Full Scope"}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Budget:</Text>
          <Text style={styles.summaryVal}>
            {currency} {getEffectiveBudgetAmount()}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>Timeline:</Text>
          <Text style={styles.summaryVal}>{timeline}</Text>
        </View>
      </View>

      {/* Description Textarea */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputGroupLabel}>Project Vision & Description *</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="Describe your goals, desired features, target audience, or aesthetic direction..."
          placeholderTextColor={colors.neutral.gray400}
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
        />
      </View>

      {/* Reference Links */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputGroupLabel}>Reference Link / Figma / Drive (Optional)</Text>
        <View style={styles.iconInputRow}>
          <Link2 color={colors.neutral.gray400} size={18} style={styles.inputLeadingIcon} />
          <TextInput
            style={[styles.textInput, styles.iconInput]}
            placeholder="https://figma.com/... or https://drive.google.com/..."
            placeholderTextColor={colors.neutral.gray400}
            value={referenceUrl}
            onChangeText={setReferenceUrl}
            autoCapitalize="none"
          />
        </View>
      </View>

      {/* Contact Details */}
      <Text style={[styles.inputGroupLabel, { marginTop: 6 }]}>Proposal Contact Information</Text>

      <View style={styles.inputGroup}>
        <View style={styles.iconInputRow}>
          <User color={colors.neutral.gray400} size={18} style={styles.inputLeadingIcon} />
          <TextInput
            style={[styles.textInput, styles.iconInput]}
            placeholder="Your Full Name"
            placeholderTextColor={colors.neutral.gray400}
            value={clientName}
            onChangeText={setClientName}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <View style={styles.iconInputRow}>
          <Mail color={colors.neutral.gray400} size={18} style={styles.inputLeadingIcon} />
          <TextInput
            style={[styles.textInput, styles.iconInput]}
            placeholder="Your Email Address *"
            placeholderTextColor={colors.neutral.gray400}
            keyboardType="email-address"
            autoCapitalize="none"
            value={clientEmail}
            onChangeText={setClientEmail}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <View style={styles.iconInputRow}>
          <Phone color={colors.neutral.gray400} size={18} style={styles.inputLeadingIcon} />
          <TextInput
            style={[styles.textInput, styles.iconInput]}
            placeholder="Phone / WhatsApp (Optional)"
            placeholderTextColor={colors.neutral.gray400}
            keyboardType="phone-pad"
            value={clientPhone}
            onChangeText={setClientPhone}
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
              <Text style={styles.modalHeaderTitle}>Start a Studio Project</Text>
              <Text style={styles.modalHeaderSub}>Bravework Creative Solutions</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <X color={colors.neutral.gray600} size={20} />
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
                          styles.stepCircleText,
                          (isCurrent || isComplete) && styles.stepCircleTextActive,
                        ]}
                      >
                        {stage}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      isCurrent && styles.stepLabelActive,
                      isComplete && styles.stepLabelComplete,
                    ]}
                  >
                    {stage === 1 ? "Discipline" : stage === 2 ? "Budget" : "Brief"}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Scrollable Stage Content */}
          <ScrollView
            style={styles.modalBody}
            contentContainerStyle={styles.modalBodyContent}
            showsVerticalScrollIndicator={false}
          >
            {currentStage === 1 && renderStage1()}
            {currentStage === 2 && renderStage2()}
            {currentStage === 3 && renderStage3()}
          </ScrollView>

          {/* Footer Navigation Buttons */}
          <View style={styles.modalFooter}>
            {currentStage > 1 && (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={handleBack}
                disabled={isSubmitting}
              >
                <ChevronLeft color={colors.neutral.gray700} size={18} />
                <Text style={styles.backBtnText}>Back</Text>
              </TouchableOpacity>
            )}

            {currentStage < 3 ? (
              <TouchableOpacity style={styles.primaryNextBtn} onPress={handleNext}>
                <Text style={styles.primaryNextBtnText}>Continue</Text>
                <ChevronRight color={colors.neutral.white} size={18} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.submitInquiryBtn}
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.neutral.white} size="small" />
                ) : (
                  <>
                    <Send color={colors.neutral.white} size={18} />
                    <Text style={styles.submitInquiryBtnText}>Submit Project Brief</Text>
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
    backgroundColor: "rgba(1, 38, 65, 0.75)",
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
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray100,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.secondary.dark,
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
    paddingVertical: 12,
    backgroundColor: colors.neutral.gray50,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
  },
  stepIndicatorWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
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
  stepCircleText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray600,
  },
  stepCircleTextActive: {
    color: colors.neutral.white,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray500,
  },
  stepLabelActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  stepLabelComplete: {
    color: colors.secondary.DEFAULT,
  },
  modalBody: {
    flex: 1,
  },
  modalBodyContent: {
    padding: 20,
    paddingBottom: 28,
  },
  stageContent: {
    gap: 12,
  },
  stageTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  stageSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 8,
  },
  inputGroupLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    marginBottom: 6,
  },
  serviceGrid: {
    gap: 8,
  },
  serviceOptionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1.5,
    borderColor: colors.neutral.gray200,
    gap: 12,
  },
  serviceOptionCardActive: {
    backgroundColor: "#f0fdf4",
    borderColor: colors.primary.DEFAULT,
  },
  serviceOptionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  serviceOptionIconActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  serviceOptionTextCol: {
    flex: 1,
  },
  serviceOptionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray800,
  },
  serviceOptionTitleActive: {
    color: colors.primary.DEFAULT,
  },
  serviceOptionPrice: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  scopeSection: {
    marginTop: 8,
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  scopeChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  scopeChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  scopeChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  scopeChipTextActive: {
    color: colors.neutral.white,
  },
  currencyToggleRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  currencyBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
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
  budgetChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  budgetChipActive: {
    backgroundColor: "#f0fdf4",
    borderColor: colors.primary.DEFAULT,
  },
  budgetChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  budgetChipTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  customBudgetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  budgetInput: {
    flex: 1,
  },
  budgetSeparator: {
    fontSize: 13,
    color: colors.neutral.gray500,
    fontWeight: "600",
  },
  timelineList: {
    gap: 8,
  },
  timelineCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  timelineCardActive: {
    backgroundColor: "#f0fdf4",
    borderColor: colors.primary.DEFAULT,
  },
  timelineTextCol: {
    flex: 1,
  },
  timelineLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
  },
  timelineLabelActive: {
    color: colors.primary.DEFAULT,
  },
  timelineDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  summaryBox: {
    backgroundColor: "#f0fdf4",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#bbf7d0",
    gap: 6,
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryKey: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray600,
  },
  summaryVal: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  inputGroup: {
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  textArea: {
    minHeight: 80,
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
    zIndex: 2,
  },
  iconInput: {
    flex: 1,
    paddingLeft: 38,
  },
  modalFooter: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
    backgroundColor: colors.neutral.white,
    gap: 12,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.neutral.gray100,
    gap: 4,
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  primaryNextBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.primary.DEFAULT,
    gap: 6,
  },
  primaryNextBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  submitInquiryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.primary.DEFAULT,
    gap: 8,
  },
  submitInquiryBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
