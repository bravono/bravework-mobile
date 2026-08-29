import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  Sparkles,
  Sliders,
  DollarSign,
  Clock,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  Check,
} from "lucide-react-native";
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
  formatCurrencySymbol,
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

export default function StudioScopeConfigurator({
  exchangeRates = DEFAULT_EXCHANGE_RATES,
  onRequestProposal,
}: StudioScopeConfiguratorProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(STUDIO_SERVICES_CATALOG[0].id);
  const [selectedScope, setSelectedScope] = useState<string>("");
  const [complexity, setComplexity] = useState<ProjectComplexity>("standard");
  const [turnaround, setTurnaround] = useState<TurnaroundSpeed>("standard");
  const [currency, setCurrency] = useState<StudioCurrency>("NGN");

  const currentService: StudioServiceDefinition = useMemo(() => {
    return STUDIO_SERVICES_CATALOG.find((s) => s.id === selectedServiceId) || STUDIO_SERVICES_CATALOG[0];
  }, [selectedServiceId]);

  // Set default subscope when discipline changes
  useEffect(() => {
    if (currentService.subServices && currentService.subServices.length > 0) {
      setSelectedScope(currentService.subServices[0].name);
    } else {
      setSelectedScope("");
    }
  }, [currentService]);

  // Parse numeric base price in NGN from startingPrice string (e.g. "₦250,000" -> 250000)
  const basePriceNGN = useMemo(() => {
    const rawDigits = currentService.startingPrice.replace(/[^\d]/g, "");
    return parseInt(rawDigits, 10) || 250000;
  }, [currentService]);

  // Dynamic estimate calculation
  const estimate = useMemo(() => {
    return calculateDynamicScopeEstimate({
      basePriceNGN,
      complexity,
      turnaround,
      targetCurrency: currency,
      exchangeRates,
    });
  }, [basePriceNGN, complexity, turnaround, currency, exchangeRates]);

  const handleProposalPress = () => {
    onRequestProposal({
      serviceId: currentService.id,
      serviceTitle: currentService.title,
      scope: selectedScope || currentService.title,
      complexity,
      turnaround,
      currency,
      estimatedBudget: estimate.formattedDisplay,
    });
  };

  return (
    <View style={styles.container}>
      {/* Header Banner */}
      <View style={styles.headerRow}>
        <View style={styles.headerIconCircle}>
          <Sliders color={colors.primary.DEFAULT} size={20} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Interactive Scope Configurator</Text>
          <Text style={styles.headerSub}>
            Customize project parameters and estimate production investment.
          </Text>
        </View>
      </View>

      {/* 1. Creative Discipline Picker */}
      <Text style={styles.sectionLabel}>1. Creative Discipline</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.disciplineRow}>
        {STUDIO_SERVICES_CATALOG.map((service) => {
          const isSelected = service.id === selectedServiceId;
          return (
            <TouchableOpacity
              key={service.id}
              style={[styles.disciplineChip, isSelected && styles.disciplineChipActive]}
              onPress={() => setSelectedServiceId(service.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.disciplineChipText, isSelected && styles.disciplineChipTextActive]}>
                {service.title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 2. Sub-scope Deliverable */}
      {currentService.subServices && currentService.subServices.length > 0 && (
        <View style={styles.blockSection}>
          <Text style={styles.sectionLabel}>2. Specific Deliverable Scope</Text>
          <View style={styles.wrapGrid}>
            {currentService.subServices.map((sub, idx) => {
              const isSelected = selectedScope === sub.name;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.scopeBtn, isSelected && styles.scopeBtnActive]}
                  onPress={() => setSelectedScope(sub.name)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.scopeBtnText, isSelected && styles.scopeBtnTextActive]}>
                    {sub.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* 3. Production Complexity */}
      <View style={styles.blockSection}>
        <Text style={styles.sectionLabel}>3. Production Complexity</Text>
        <View style={styles.complexityRow}>
          {(["standard", "complex", "enterprise"] as ProjectComplexity[]).map((level) => {
            const isSelected = complexity === level;
            const config = COMPLEXITY_MULTIPLIERS[level];
            return (
              <TouchableOpacity
                key={level}
                style={[styles.complexityCard, isSelected && styles.complexityCardActive]}
                onPress={() => setComplexity(level)}
                activeOpacity={0.8}
              >
                <View style={styles.complexityHeader}>
                  <Text style={[styles.complexityTitle, isSelected && styles.complexityTitleActive]}>
                    {config.label}
                  </Text>
                  <Text style={styles.complexityMultiplier}>{config.multiplier}x</Text>
                </View>
                <Text style={styles.complexityDesc} numberOfLines={2}>
                  {config.description}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 4. Turnaround Speed */}
      <View style={styles.blockSection}>
        <Text style={styles.sectionLabel}>4. Turnaround Speed</Text>
        <View style={styles.turnaroundRow}>
          <TouchableOpacity
            style={[styles.turnaroundBtn, turnaround === "standard" && styles.turnaroundBtnActive]}
            onPress={() => setTurnaround("standard")}
            activeOpacity={0.8}
          >
            <Clock color={turnaround === "standard" ? colors.primary.DEFAULT : colors.neutral.gray500} size={16} />
            <Text style={[styles.turnaroundBtnText, turnaround === "standard" && styles.turnaroundBtnTextActive]}>
              Standard Lifecycle
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.turnaroundBtn, turnaround === "expedited" && styles.turnaroundBtnActive]}
            onPress={() => setTurnaround("expedited")}
            activeOpacity={0.8}
          >
            <Zap color={turnaround === "expedited" ? colors.tertiary.DEFAULT : colors.neutral.gray500} size={16} />
            <Text style={[styles.turnaroundBtnText, turnaround === "expedited" && styles.turnaroundBtnTextActive]}>
              Expedited (+25%)
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 5. Currency Selector & Dynamic Price Box */}
      <View style={styles.priceEstimateCard}>
        <View style={styles.currencyToggleHeader}>
          <Text style={styles.estimateLabel}>Estimated Investment</Text>
          <View style={styles.currencyPillsRow}>
            {(["NGN", "USD", "GBP", "EUR"] as StudioCurrency[]).map((curr) => {
              const isSelected = currency === curr;
              return (
                <TouchableOpacity
                  key={curr}
                  style={[styles.currencyPill, isSelected && styles.currencyPillActive]}
                  onPress={() => setCurrency(curr)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.currencyPillText, isSelected && styles.currencyPillTextActive]}>
                    {curr}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Text style={styles.bigPriceText}>{estimate.formattedDisplay}</Text>

        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownItem}>
            Base: {formatCurrencySymbol(estimate.baseAmountNGN, "NGN")}
          </Text>
          <Text style={styles.breakdownDot}>•</Text>
          <Text style={styles.breakdownItem}>
            Multiplier: {estimate.complexityMultiplier}x
          </Text>
          {turnaround === "expedited" && (
            <>
              <Text style={styles.breakdownDot}>•</Text>
              <Text style={[styles.breakdownItem, { color: colors.tertiary.DEFAULT }]}>
                Rush: +25%
              </Text>
            </>
          )}
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.requestProposalBtn}
          onPress={handleProposalPress}
          activeOpacity={0.85}
        >
          <Text style={styles.requestProposalBtnText}>Request Proposal for this Scope</Text>
          <ArrowRight color={colors.neutral.white} size={16} />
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
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
    paddingBottom: 12,
  },
  headerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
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
    color: colors.neutral.gray200,
    marginTop: 2,
    lineHeight: 15,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  disciplineRow: {
    gap: 8,
    paddingBottom: 8,
  },
  disciplineChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  disciplineChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  disciplineChipText: {
    fontSize: 12,
    color: colors.neutral.gray200,
    fontWeight: "600",
  },
  disciplineChipTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  blockSection: {
    marginTop: 14,
  },
  wrapGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  scopeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  scopeBtnActive: {
    backgroundColor: "rgba(34, 197, 94, 0.2)",
    borderColor: colors.primary.DEFAULT,
  },
  scopeBtnText: {
    fontSize: 11,
    color: colors.neutral.gray300,
  },
  scopeBtnTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  complexityRow: {
    flexDirection: "row",
    gap: 8,
  },
  complexityCard: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  complexityCardActive: {
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    borderColor: colors.primary.DEFAULT,
  },
  complexityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  complexityTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  complexityTitleActive: {
    color: colors.primary.DEFAULT,
  },
  complexityMultiplier: {
    fontSize: 10,
    color: colors.neutral.gray400,
    fontWeight: "bold",
  },
  complexityDesc: {
    fontSize: 10,
    color: colors.neutral.gray400,
    lineHeight: 13,
  },
  turnaroundRow: {
    flexDirection: "row",
    gap: 8,
  },
  turnaroundBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderRadius: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  turnaroundBtnActive: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderColor: colors.neutral.white,
  },
  turnaroundBtnText: {
    fontSize: 11,
    color: colors.neutral.gray300,
    fontWeight: "600",
  },
  turnaroundBtnTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  priceEstimateCard: {
    backgroundColor: colors.neutral.black,
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  currencyToggleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  estimateLabel: {
    fontSize: 11,
    color: colors.neutral.gray400,
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  currencyPillsRow: {
    flexDirection: "row",
    gap: 4,
  },
  currencyPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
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
  bigPriceText: {
    fontSize: 28,
    fontWeight: "black",
    color: colors.primary.DEFAULT,
    marginVertical: 4,
  },
  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
  },
  breakdownItem: {
    fontSize: 11,
    color: colors.neutral.gray400,
  },
  breakdownDot: {
    fontSize: 11,
    color: colors.neutral.gray600,
  },
  requestProposalBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
  },
  requestProposalBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
