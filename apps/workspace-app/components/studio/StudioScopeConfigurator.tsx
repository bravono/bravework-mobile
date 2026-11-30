import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { colors } from "@bravework/theme";
import { Check, ChevronRight, Sparkles, SlidersHorizontal } from "lucide-react-native";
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

const CURRENCIES: StudioCurrency[] = ["NGN", "USD", "GBP", "EUR"];

/**
 * Interactive scope configuration.
 *
 * The four-block layout: the discipline, the complexity tier, the turnaround
 * and currency, and the live estimate card. Everything stays on one card and
 * every change recalculates the estimate immediately.
 */
export default function StudioScopeConfigurator({
  exchangeRates = DEFAULT_EXCHANGE_RATES,
  onRequestProposal,
}: StudioScopeConfiguratorProps) {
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
          <SlidersHorizontal color={colors.primary.light} size={18} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Configure your project scope</Text>
          <Text style={styles.headerSub}>
            Customize project parameters and see the production investment as you go.
          </Text>
        </View>
      </View>

      {/* BLOCK 1 — discipline */}
      <View style={styles.block}>
        <View style={styles.blockHeader}>
          <View style={styles.blockNumber}>
            <Text style={styles.blockNumberText}>1</Text>
          </View>
          <Text style={styles.blockTitle}>What are we making?</Text>
        </View>

        <View style={styles.optionList}>
          {STUDIO_SERVICES_CATALOG.map((service) => {
            const isSelected = service.id === selectedServiceId;
            return (
              <TouchableOpacity
                key={service.id}
                style={[styles.optionRow, isSelected && styles.optionRowActive]}
                onPress={() => setSelectedServiceId(service.id)}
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
                  <Check color={colors.primary.light} size={18} />
                ) : (
                  <ChevronRight color={colors.neutral.gray500} size={16} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.inlineLabel}>Project brief (optional)</Text>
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
      </View>

      {/* BLOCK 2 — complexity */}
      <View style={styles.block}>
        <View style={styles.blockHeader}>
          <View style={styles.blockNumber}>
            <Text style={styles.blockNumberText}>2</Text>
          </View>
          <Text style={styles.blockTitle}>How detailed should it be?</Text>
        </View>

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
                  {COMPLEXITY_MULTIPLIERS[level].label} · {COMPLEXITY_MULTIPLIERS[level].multiplier}x
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.helperText}>{COMPLEXITY_MULTIPLIERS[complexity].description}</Text>
      </View>

      {/* BLOCK 3 — turnaround + currency */}
      <View style={styles.block}>
        <View style={styles.blockHeader}>
          <View style={styles.blockNumber}>
            <Text style={styles.blockNumberText}>3</Text>
          </View>
          <Text style={styles.blockTitle}>Timeline &amp; currency</Text>
        </View>

        <View style={styles.pillRow}>
          <TouchableOpacity
            style={[styles.pill, turnaround === "standard" && styles.pillActive]}
            onPress={() => setTurnaround("standard")}
            activeOpacity={0.85}
          >
            <Text style={[styles.pillText, turnaround === "standard" && styles.pillTextActive]}>
              Standard lifecycle
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pill, turnaround === "expedited" && styles.pillActive]}
            onPress={() => setTurnaround("expedited")}
            activeOpacity={0.85}
          >
            <Text style={[styles.pillText, turnaround === "expedited" && styles.pillTextActive]}>
              Expedited (+25%)
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.currencyRow}>
          {CURRENCIES.map((curr) => (
            <TouchableOpacity
              key={curr}
              style={[styles.currencyPill, currency === curr && styles.currencyPillActive]}
              onPress={() => setCurrency(curr)}
              activeOpacity={0.85}
            >
              <Text
                style={[styles.currencyPillText, currency === curr && styles.currencyPillTextActive]}
              >
                {curr}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* BLOCK 4 — live estimate */}
      <View style={styles.estimateCard}>
        <View style={styles.estimateHeaderRow}>
          <Text style={styles.estimateLabel}>Estimated investment</Text>
          <Sparkles color={colors.primary.light} size={14} />
        </View>
        <Text style={styles.bigPrice}>{estimate.formattedDisplay}</Text>
        <Text style={styles.estimateBreakdown}>
          {currentService.title} · {COMPLEXITY_MULTIPLIERS[complexity].label}
          {turnaround === "expedited" ? " · expedited timeline" : " · standard timeline"}
        </Text>
        <Text style={styles.estimateNote}>
          Indicative estimate only. Final quote follows your brief and studio director review.
        </Text>

        <TouchableOpacity style={styles.requestBtn} onPress={handleSubmit} activeOpacity={0.85}>
          <Text style={styles.requestBtnText}>Request a proposal</Text>
          <ChevronRight color={colors.neutral.white} size={16} />
        </TouchableOpacity>
      </View>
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
  block: {
    marginBottom: 14,
  },
  blockHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  blockNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
  },
  blockNumberText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  blockTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  optionList: {
    gap: 8,
    marginBottom: 10,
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
  inlineLabel: {
    fontSize: 11,
    color: colors.neutral.gray400,
    marginBottom: 6,
    marginTop: 2,
  },
  briefInput: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    color: colors.neutral.white,
    fontSize: 13,
    padding: 12,
    minHeight: 72,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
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
  helperText: {
    fontSize: 11,
    color: colors.neutral.gray400,
    lineHeight: 16,
  },
  currencyRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 4,
  },
  currencyPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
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
  estimateCard: {
    backgroundColor: colors.neutral.black,
    borderRadius: 16,
    padding: 16,
  },
  estimateHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  estimateBreakdown: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray200,
    marginBottom: 4,
  },
  estimateNote: {
    fontSize: 11,
    color: colors.neutral.gray400,
    lineHeight: 16,
    marginBottom: 12,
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
