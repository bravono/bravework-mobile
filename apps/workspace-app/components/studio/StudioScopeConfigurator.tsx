import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { colors } from "@bravework/theme";
import { Check, ChevronRight, Pencil, Sparkles } from "lucide-react-native";
import {
  STUDIO_SERVICES_CATALOG,
  StudioServiceDefinition,
} from "../../utils/studioData";
import {
  ProjectComplexity,
  TurnaroundSpeed,
  StudioCurrency,
  COMPLEXITY_MULTIPLIERS,
  calculateDynamicScopeEstimate,
  DEFAULT_EXCHANGE_RATES,
} from "../../utils/studioCalculator";

interface ConfiguredScopeProposal {
  serviceId: string;
  serviceTitle: string;
  scope: string;
  complexity: ProjectComplexity;
  turnaround: TurnaroundSpeed;
  currency: StudioCurrency;
  estimatedBudget: string;
}

interface StudioScopeConfiguratorProps {
  exchangeRates?: Record<string, number>;
  onRequestProposal: (proposal: ConfiguredScopeProposal) => void;
}

type Step = 1 | 2 | 3;

/**
 * Simplified project planner.
 *
 * Replaces the old four-block "Interactive Scope Configurator": one question at
 * a time — what are we making, tell us about your project, and how soon — with
 * the estimate shown on a single compact card.
 */
export default function StudioScopeConfigurator({
  exchangeRates = DEFAULT_EXCHANGE_RATES,
  onRequestProposal,
}: StudioScopeConfiguratorProps) {
  const [step, setStep] = useState<Step>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(STUDIO_SERVICES_CATALOG[0].id);
  const [projectBrief, setProjectBrief] = useState<string>("");
  const [complexity, setComplexity] = useState<ProjectComplexity>("standard");
  const [turnaround, setTurnaround] = useState<TurnaroundSpeed>("standard");
  const [currency, setCurrency] = useState<StudioCurrency>("NGN");

  const currentService: StudioServiceDefinition = useMemo(() => {
    return STUDIO_SERVICES_CATALOG.find((s) => s.id === selectedServiceId) || STUDIO_SERVICES_CATALOG[0];
  }, [selectedServiceId]);

  const basePriceNGN = useMemo(() => {
    const rawDigits = currentService.startingPrice.replace(/[^\d]/g, "");
    return parseInt(rawDigits, 10) || 250000;
  }, [currentService]);

  const estimate = useMemo(() => {
    return calculateDynamicScopeEstimate({
      basePriceNGN,
      complexity,
      turnaround,
      targetCurrency: currency,
      exchangeRates,
    });
  }, [basePriceNGN, complexity, turnaround, currency, exchangeRates]);

  const handleSubmit = () => {
    onRequestProposal({
      serviceId: currentService.id,
      serviceTitle: currentService.title,
      scope: projectBrief.trim() || currentService.title,
      complexity,
      turnaround,
      currency,
      estimatedBudget: estimate.formattedDisplay,
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerIconCircle}>
          <Sparkles color={colors.primary.DEFAULT} size={18} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Plan your project</Text>
          <Text style={styles.headerSub}>Two quick questions and we&apos;ll estimate the investment.</Text>
        </View>
      </View>

      {/* STEP 1 — what are we making */}
      <View style={styles.stepBlock}>
        <View style={styles.stepHeader}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>1</Text>
          </View>
          <Text style={styles.stepTitle}>What are we making?</Text>
          {step > 1 && (
            <TouchableOpacity onPress={() => setStep(1)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Pencil color={colors.neutral.gray400} size={14} />
            </TouchableOpacity>
          )}
        </View>

        {step === 1 ? (
          <View style={styles.optionList}>
            {STUDIO_SERVICES_CATALOG.map((service) => {
              const isSelected = service.id === selectedServiceId;
              return (
                <TouchableOpacity
                  key={service.id}
                  style={[styles.optionRow, isSelected && styles.optionRowActive]}
                  onPress={() => {
                    setSelectedServiceId(service.id);
                    setStep(2);
                  }}
                  activeOpacity={0.85}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionTitle, isSelected && styles.optionTitleActive]}>
                      {service.title}
                    </Text>
                    <Text style={styles.optionSub} numberOfLines={1}>
                      From {service.startingPrice}
                    </Text>
                  </View>
                  {isSelected ? (
                    <Check color={colors.primary.DEFAULT} size={18} />
                  ) : (
                    <ChevronRight color={colors.neutral.gray400} size={16} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <Text style={styles.summaryLine}>{currentService.title}</Text>
        )}
      </View>

      {/* STEP 2 — tell us about your project */}
      {step >= 2 && (
        <View style={styles.stepBlock}>
          <View style={styles.stepHeader}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <Text style={styles.stepTitle}>Tell us about your project</Text>
            {step > 2 && (
              <TouchableOpacity onPress={() => setStep(2)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Pencil color={colors.neutral.gray400} size={14} />
              </TouchableOpacity>
            )}
          </View>

          {step === 2 ? (
            <>
              <TextInput
                style={styles.briefInput}
                placeholder="e.g. A 30-second 3D advert for our new sneaker line, launching in March."
                placeholderTextColor={colors.neutral.gray500}
                value={projectBrief}
                onChangeText={setProjectBrief}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              <Text style={styles.inlineLabel}>How detailed should it be?</Text>
              <View style={styles.pillRow}>
                {(["standard", "complex", "enterprise"] as ProjectComplexity[]).map((level) => {
                  const isSelected = complexity === level;
                  return (
                    <TouchableOpacity
                      key={level}
                      style={[styles.pill, isSelected && styles.pillActive]}
                      onPress={() => setComplexity(level)}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>
                        {COMPLEXITY_MULTIPLIERS[level].label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.inlineLabel}>How soon do you need it?</Text>
              <View style={styles.pillRow}>
                <TouchableOpacity
                  style={[styles.pill, turnaround === "standard" && styles.pillActive]}
                  onPress={() => setTurnaround("standard")}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.pillText, turnaround === "standard" && styles.pillTextActive]}>
                    Normal pace
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.pill, turnaround === "expedited" && styles.pillActive]}
                  onPress={() => setTurnaround("expedited")}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.pillText, turnaround === "expedited" && styles.pillTextActive]}>
                    Rush (+25%)
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.continueBtn} onPress={() => setStep(3)} activeOpacity={0.85}>
                <Text style={styles.continueBtnText}>See my estimate</Text>
                <ChevronRight color={colors.neutral.white} size={16} />
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.summaryLine} numberOfLines={2}>
              {projectBrief.trim() || "No brief added yet"}
            </Text>
          )}
        </View>
      )}

      {/* STEP 3 — estimate + request */}
      {step === 3 && (
        <View style={styles.estimateCard}>
          <Text style={styles.estimateLabel}>Estimated investment</Text>
          <Text style={styles.bigPrice}>{estimate.formattedDisplay}</Text>
          <Text style={styles.estimateNote}>
            Indicative range for a {COMPLEXITY_MULTIPLIERS[complexity].label.toLowerCase()} project
            {turnaround === "expedited" ? " on a rush timeline" : ""}. Final quote follows your brief.
          </Text>

          <View style={styles.currencyRow}>
            {(["NGN", "USD", "GBP", "EUR"] as StudioCurrency[]).map((curr) => (
              <TouchableOpacity
                key={curr}
                style={[styles.currencyPill, currency === curr && styles.currencyPillActive]}
                onPress={() => setCurrency(curr)}
              >
                <Text style={[styles.currencyPillText, currency === curr && styles.currencyPillTextActive]}>
                  {curr}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.requestBtn} onPress={handleSubmit} activeOpacity={0.85}>
            <Text style={styles.requestBtnText}>Request a proposal</Text>
            <ChevronRight color={colors.neutral.white} size={16} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.secondary.dark,
    borderRadius: 20,
    padding: 18,
    marginHorizontal: 16,
    marginVertical: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  headerIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  headerSub: {
    fontSize: 11,
    color: colors.neutral.gray300,
    marginTop: 2,
  },
  stepBlock: {
    marginBottom: 14,
  },
  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  stepNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  stepTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  optionList: {
    gap: 8,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  optionRowActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: "rgba(0, 135, 81, 0.18)",
  },
  optionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray100,
  },
  optionTitleActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  optionSub: {
    fontSize: 10,
    color: colors.neutral.gray400,
    marginTop: 2,
  },
  summaryLine: {
    fontSize: 12,
    color: colors.neutral.gray200,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  briefInput: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    color: colors.neutral.white,
    fontSize: 13,
    padding: 12,
    minHeight: 76,
    marginBottom: 10,
  },
  inlineLabel: {
    fontSize: 11,
    color: colors.neutral.gray400,
    marginBottom: 6,
    marginTop: 4,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  pill: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  pillActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  pillText: {
    fontSize: 11,
    color: colors.neutral.gray300,
    fontWeight: "600",
  },
  pillTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  continueBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
    paddingVertical: 11,
    marginTop: 4,
  },
  continueBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  estimateCard: {
    backgroundColor: colors.neutral.black,
    borderRadius: 16,
    padding: 16,
  },
  estimateLabel: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    fontWeight: "bold",
    color: colors.neutral.gray400,
  },
  bigPrice: {
    fontSize: 26,
    fontWeight: "900",
    color: colors.primary.light,
    marginVertical: 4,
  },
  estimateNote: {
    fontSize: 11,
    color: colors.neutral.gray400,
    lineHeight: 16,
    marginBottom: 10,
  },
  currencyRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 12,
  },
  currencyPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  currencyPillActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  currencyPillText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.neutral.gray300,
  },
  currencyPillTextActive: {
    color: colors.neutral.white,
  },
  requestBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
    paddingVertical: 12,
  },
  requestBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
