import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { useAuth } from "../../context/auth";
import {
  normalizeStudioWork,
  type StudioWorkRow,
} from "@bravework/api-client";
import {
  STUDIO_SERVICES_CATALOG,
  StudioServiceDefinition,
  StudioIconName,
} from "../../utils/studioData";
import { offlineStorage, CACHE_KEYS } from "../../utils/offlineStorage";
import StudioWorkDetailsModal from "../../components/studio/StudioWorkDetailsModal";
import { StudioWizardModal } from "../../components/studio/StudioWizardModal";
import StudioScopeConfigurator from "../../components/studio/StudioScopeConfigurator";
import UserStatusBar from "../../components/common/UserStatusBar";
import {
  Sparkles,
  Smartphone,
  Bot,
  Palette,
  Tv,
  Gamepad2,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Send,
  Layers,
  Clock,
  Briefcase,
  ExternalLink,
  ShieldCheck,
  Zap,
} from "lucide-react-native";
import { formatDate, formatNaira, getStatusStyle, getStatusLabel } from "../../utils/formatters";
import { useStickyFooterReporter } from "../../utils/useStickyFooterHeight";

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

export default function StudioScreen() {
  const { user, apiClient, pendingAction, clearPendingAction } = useAuth();

  // Publish the sticky footer's height so the Ask AI pill floats above it.
  const reportFooterHeight = useStickyFooterReporter();

  // Wizard Modal State
  const [wizardVisible, setWizardVisible] = useState<boolean>(false);
  const [wizardInitialServiceId, setWizardInitialServiceId] = useState<string | null>(null);
  const [wizardInitialBrief, setWizardInitialBrief] = useState<string>("");
  const [wizardInitialBudget, setWizardInitialBudget] = useState<string>("");

  // UI State
  const [expandedServices, setExpandedServices] = useState<Record<string, boolean>>({});
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>("All");
  const [userOrders, setUserOrders] = useState<any[]>([]);

  // Featured studio work, loaded from the database (no hardcoded portfolio)
  const [featuredWork, setFeaturedWork] = useState<StudioWorkRow[]>([]);
  const [isLoadingWork, setIsLoadingWork] = useState<boolean>(true);
  const [selectedWork, setSelectedWork] = useState<StudioWorkRow | null>(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Resume pending studio brief after login
  useEffect(() => {
    if (user && pendingAction?.type === "studio_brief") {
      const { budget, brief, serviceId } = pendingAction.payload;
      if (serviceId) setWizardInitialServiceId(serviceId);
      if (brief) setWizardInitialBrief(brief);
      if (budget) setWizardInitialBudget(budget);
      setWizardVisible(true);
      clearPendingAction();
    }
  }, [user, pendingAction]);

  // Fetch user orders when authenticated
  const fetchUserOrders = useCallback(async () => {
    if (!user) {
      setUserOrders([]);
      return;
    }
    setIsLoadingOrders(true);
    try {
      const orders = await apiClient.getUserOrders();
      setUserOrders(Array.isArray(orders) ? orders : []);
    } catch (err: any) {
      console.warn("[StudioScreen] Could not fetch user orders:", err.message);
    } finally {
      setIsLoadingOrders(false);
    }
  }, [user, apiClient]);

  const fetchFeaturedWork = useCallback(async () => {
    setIsLoadingWork(true);
    try {
      const rows = await apiClient.getStudioFeaturedWork();
      const normalized = (Array.isArray(rows) ? rows : []).map(normalizeStudioWork);
      offlineStorage.setCachedData(CACHE_KEYS.STUDIO_FEATURED_WORK, normalized);
      setFeaturedWork(normalized);
    } catch (err: any) {
      console.warn("[StudioScreen] Could not fetch featured studio work:", err.message);
      const cached = offlineStorage.getCachedData<StudioWorkRow[]>(CACHE_KEYS.STUDIO_FEATURED_WORK, true);
      if (cached && Array.isArray(cached)) setFeaturedWork(cached);
    } finally {
      setIsLoadingWork(false);
    }
  }, [apiClient]);

  useEffect(() => {
    fetchUserOrders();
    fetchFeaturedWork();
  }, [fetchUserOrders, fetchFeaturedWork]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchUserOrders(), fetchFeaturedWork()]);
    setRefreshing(false);
  };

  const toggleExpandService = (id: string) => {
    setExpandedServices((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({ USD: 1, NGN: 1500, GBP: 0.79, EUR: 0.92 });

  useEffect(() => {
    apiClient
      .getExchangeRates()
      .then((res) => {
        if (res && res.rates) {
          setExchangeRates(res.rates);
        }
      })
      .catch(() => {});
  }, [apiClient]);

  const handleOpenWizard = (serviceId?: string) => {
    setWizardInitialServiceId(serviceId || null);
    setWizardInitialBrief("");
    setWizardInitialBudget("");
    setWizardVisible(true);
  };

  const handleConfiguredProposal = (proposal: {
    serviceId: string;
    serviceTitle: string;
    scope: string;
    complexity: string;
    turnaround: string;
    currency: string;
    estimatedBudget: string;
  }) => {
    setWizardInitialServiceId(proposal.serviceId);
    setWizardInitialBrief(
      `Configured Scope: ${proposal.scope}\nComplexity: ${proposal.complexity.toUpperCase()}\nTurnaround: ${
        proposal.turnaround === "expedited" ? "Expedited (+25%)" : "Standard"
      }`
    );
    setWizardInitialBudget(proposal.estimatedBudget);
    setWizardVisible(true);
  };

  // Filter categories
  const categoriesList = ["All", ...Array.from(new Set(STUDIO_SERVICES_CATALOG.map((s) => s.category)))];

  const filteredServices =
    selectedFilterCategory === "All"
      ? STUDIO_SERVICES_CATALOG
      : STUDIO_SERVICES_CATALOG.filter((s) => s.category === selectedFilterCategory);

  return (
    <View style={styles.screenWrapper}>
      <UserStatusBar user={user} />
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary.DEFAULT]} />}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>
            Bravework <Text style={{ color: colors.primary.light }}>Studio</Text>
          </Text>
          <Text style={styles.heroSubtitle}>
            Elevating brands through cutting-edge 3D Animation, VFX, Web, and Mobile experiences. Nigerian-born, globally trusted.
          </Text>

          <TouchableOpacity
            style={styles.heroCtaBtn}
            onPress={() => handleOpenWizard()}
            activeOpacity={0.85}
          >
            <Zap color={colors.neutral.white} size={16} />
            <Text style={styles.heroCtaBtnText}>Request Custom Quote</Text>
            <ChevronRight color={colors.neutral.white} size={16} />
          </TouchableOpacity>
        </View>

        {/* Active Studio Orders / Inquiries Tracker */}
        {user && userOrders.length > 0 && (
          <View style={styles.ordersSection}>
            <View style={styles.sectionHeaderRow}>
              <Briefcase color={colors.secondary.DEFAULT} size={18} />
              <Text style={styles.sectionTitle}>Your Active Studio Inquiries</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Track status updates and quote proposals from studio directors.
            </Text>

            {userOrders.slice(0, 3).map((order, idx) => {
              const statusStyle = getStatusStyle(order.status);
              const statusLabel = getStatusLabel(order.status);
              return (
                <View key={order.id || idx} style={styles.orderCard}>
                  <View style={styles.orderHeaderRow}>
                    <Text style={styles.orderTitle} numberOfLines={1}>
                      {order.title || `Studio Order #${order.id}`}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                      <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>
                        {statusLabel}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.orderMetaRow}>
                    <Text style={styles.orderServiceTag}>
                      {order.serviceName || "Creative Service"}
                    </Text>
                    {order.date && (
                      <Text style={styles.orderDateText}>{formatDate(order.date)}</Text>
                    )}
                  </View>

                  {order.amount > 0 && (
                    <View style={styles.orderAmountRow}>
                      <Text style={styles.orderAmountLabel}>Quote Amount:</Text>
                      <Text style={styles.orderAmountValue}>
                        {formatNaira(order.amount)}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Interactive Dynamic Scope Configurator & Currency Converter */}
        <StudioScopeConfigurator
          exchangeRates={exchangeRates}
          onRequestProposal={handleConfiguredProposal}
        />

        {/* Portfolio Showcase Carousel */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Layers color={colors.primary.DEFAULT} size={18} />
            <Text style={styles.sectionTitle}>Featured Studio Work</Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            Recent production deliverables across Web, 3D Animation, and CGI.
          </Text>

          {isLoadingWork ? (
            <ActivityIndicator color={colors.primary.DEFAULT} style={{ marginVertical: 20 }} />
          ) : featuredWork.length === 0 ? (
            <View style={styles.portfolioEmpty}>
              <Text style={styles.portfolioEmptyText}>
                No studio projects have been published yet. Featured work appears here as soon as it is
                marked as featured in the admin dashboard.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.portfolioScrollContent}
            >
              {featuredWork.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.portfolioCard}
                  activeOpacity={0.9}
                  onPress={() => setSelectedWork(item)}
                  accessibilityLabel={`View details for ${item.title}`}
                >
                  {item.category ? (
                    <View style={styles.portfolioCategoryBadge}>
                      <Text style={styles.portfolioCategoryText}>{item.category}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.portfolioTitle}>{item.title}</Text>
                  {item.client || item.year ? (
                    <Text style={styles.portfolioClient}>
                      {item.client ? `Client: ${item.client}` : ""}
                      {item.client && item.year ? " " : ""}
                      {item.year ? `(${item.year})` : ""}
                    </Text>
                  ) : null}
                  {item.description ? (
                    <Text style={styles.portfolioDesc} numberOfLines={3}>
                      {item.description}
                    </Text>
                  ) : null}

                  {item.tools.length > 0 && (
                    <View style={styles.portfolioToolsRow}>
                      {item.tools.slice(0, 4).map((tool, tIdx) => (
                        <View key={tIdx} style={styles.toolTag}>
                          <Text style={styles.toolTagText}>{tool}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  <TouchableOpacity
                    style={styles.portfolioDetailsBtn}
                    onPress={() => setSelectedWork(item)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.portfolioDetailsBtnText}>View Details</Text>
                    <ChevronRight color={colors.primary.DEFAULT} size={14} />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Core Expertise & Services Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Core Expertise & Services</Text>
          <Text style={styles.sectionSubtitle}>
            Browse our full-service creative capabilities and request a tailored quote.
          </Text>

          {/* Category Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterPillsRow}
          >
            {categoriesList.map((cat, idx) => {
              const isSelected = selectedFilterCategory === cat;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.filterPill, isSelected && styles.filterPillActive]}
                  onPress={() => setSelectedFilterCategory(cat)}
                >
                  <Text style={[styles.filterPillText, isSelected && styles.filterPillTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Services Cards List */}
          {filteredServices.map((service) => {
            const isExpanded = !!expandedServices[service.id];
            const IconComponent = getStudioIcon(service.iconName);

            return (
              <View key={service.id} style={styles.serviceCard}>
                {/* Header */}
                <View style={styles.serviceHeaderRow}>
                  <View style={styles.serviceIconWrapper}>
                    <IconComponent color={colors.primary.DEFAULT} size={22} />
                  </View>
                  <View style={styles.serviceTitleCol}>
                    <Text style={styles.serviceCategory}>{service.category}</Text>
                    <Text style={styles.serviceTitleText}>{service.title}</Text>
                  </View>
                </View>

                {/* Description */}
                <Text style={styles.serviceDescText}>{service.description}</Text>

                {/* Tags */}
                <View style={styles.tagsRow}>
                  {service.tags.map((tag, idx) => (
                    <View key={idx} style={styles.tagBadge}>
                      <Text style={styles.tagBadgeText}>{tag}</Text>
                    </View>
                  ))}
                </View>

                {/* Key Deliverables */}
                <View style={styles.deliverablesBox}>
                  <Text style={styles.deliverablesLabel}>Key Deliverables:</Text>
                  {service.deliverables.map((deliv, idx) => (
                    <View key={idx} style={styles.delivRow}>
                      <CheckCircle2 color={colors.primary.DEFAULT} size={14} />
                      <Text style={styles.delivText}>{deliv}</Text>
                    </View>
                  ))}
                </View>

                {/* Expandable Sub-Services */}
                {service.subServices && service.subServices.length > 0 && (
                  <View style={styles.subServicesSection}>
                    <TouchableOpacity
                      style={styles.expandToggleBtn}
                      onPress={() => toggleExpandService(service.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.expandToggleText}>
                        {isExpanded ? "Hide Specializations" : `View ${service.subServices.length} Specializations`}
                      </Text>
                      {isExpanded ? (
                        <ChevronDown color={colors.primary.DEFAULT} size={16} />
                      ) : (
                        <ChevronRight color={colors.primary.DEFAULT} size={16} />
                      )}
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.subServicesGrid}>
                        {service.subServices.map((sub, sIdx) => (
                          <View key={sIdx} style={styles.subServiceItem}>
                            <Text style={styles.subServiceName}>{sub.name}</Text>
                            <Text style={styles.subServiceDesc}>{sub.description}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                )}

                {/* Footer with Price and Start Button */}
                <View style={styles.serviceFooterRow}>
                  <View>
                    <Text style={styles.priceLabel}>Starting From</Text>
                    <Text style={styles.priceValue}>{service.startingPrice}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.selectBtn}
                    onPress={() => handleOpenWizard(service.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.selectBtnText}>Get Quote</Text>
                    <ChevronRight color={colors.neutral.white} size={16} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Floating Sticky Bottom CTA — reports its height so Ask AI sits above it */}
      <View style={styles.stickyFooterWrap} pointerEvents="box-none">
        <View
          style={styles.stickyFooter}
          onLayout={(event) => reportFooterHeight(event.nativeEvent.layout.height)}
        >
        <View style={styles.stickyFooterTextCol}>
          <Text style={styles.stickyFooterTitle}>Ready to build your vision?</Text>
          <Text style={styles.stickyFooterSub}>Proposals delivered in 24 hours.</Text>
        </View>
        <TouchableOpacity
          style={styles.stickyFooterBtn}
          onPress={() => handleOpenWizard()}
          activeOpacity={0.85}
        >
          <Send color={colors.neutral.white} size={16} />
          <Text style={styles.stickyFooterBtnText}>Start Project</Text>
        </TouchableOpacity>
        </View>
      </View>

      {/* 3-Stage Studio Wizard Modal */}
      <StudioWorkDetailsModal
        visible={!!selectedWork}
        work={selectedWork}
        onClose={() => setSelectedWork(null)}
        onRequestSimilar={() => {
          const serviceId = selectedWork?.category
            ? STUDIO_SERVICES_CATALOG.find((svc) =>
                svc.title.toLowerCase().includes((selectedWork?.category || "").toLowerCase().slice(0, 6)) ||
                svc.category.toLowerCase().includes((selectedWork?.category || "").toLowerCase().slice(0, 6))
              )?.id
            : undefined;
          setSelectedWork(null);
          handleOpenWizard(serviceId);
        }}
      />

      <StudioWizardModal
        visible={wizardVisible}
        onClose={() => setWizardVisible(false)}
        initialServiceId={wizardInitialServiceId}
        initialBrief={wizardInitialBrief}
        initialBudget={wizardInitialBudget}
        onSuccess={() => {
          fetchUserOrders();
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
    backgroundColor: colors.secondary.dark,
    padding: 24,
    paddingTop: 32,
    paddingBottom: 28,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray200,
    lineHeight: 19,
    marginBottom: 16,
  },
  heroCtaBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: "flex-start",
    gap: 8,
  },
  heroCtaBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  ordersSection: {
    padding: 16,
    backgroundColor: "#ecfdf5",
    borderBottomWidth: 1,
    borderBottomColor: "#a7f3d0",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  sectionContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 14,
    marginTop: 2,
  },
  orderCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  orderHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  orderTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  orderMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  orderServiceTag: {
    fontSize: 12,
    color: colors.neutral.gray700,
  },
  orderDateText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  orderAmountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
  },
  orderAmountLabel: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  orderAmountValue: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  portfolioDetailsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
  },
  portfolioDetailsBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  portfolioEmpty: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 14,
  },
  portfolioEmptyText: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 18,
  },
  portfolioScrollContent: {
    gap: 12,
    paddingBottom: 4,
  },
  portfolioCard: {
    width: 260,
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    elevation: 2,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  portfolioCategoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#eff6ff",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  portfolioCategoryText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#2563eb",
    textTransform: "uppercase",
  },
  portfolioTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 2,
  },
  portfolioClient: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginBottom: 8,
  },
  portfolioDesc: {
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 17,
    marginBottom: 12,
  },
  portfolioToolsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: "auto",
  },
  toolTag: {
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  toolTagText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  filterPillsRow: {
    gap: 8,
    paddingBottom: 14,
  },
  filterPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  filterPillActive: {
    backgroundColor: colors.secondary.DEFAULT,
    borderColor: colors.secondary.DEFAULT,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  filterPillTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  serviceCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    elevation: 1,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  serviceHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 12,
  },
  serviceIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  serviceTitleCol: {
    flex: 1,
  },
  serviceCategory: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    textTransform: "uppercase",
  },
  serviceTitleText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginTop: 1,
  },
  serviceDescText: {
    fontSize: 13,
    color: colors.neutral.gray700,
    lineHeight: 18,
    marginBottom: 12,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  tagBadge: {
    backgroundColor: "#f8fafc",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  tagBadgeText: {
    fontSize: 10,
    color: colors.neutral.gray700,
    fontWeight: "600",
  },
  deliverablesBox: {
    backgroundColor: colors.neutral.gray50,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    gap: 6,
  },
  deliverablesLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  delivRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  delivText: {
    fontSize: 12,
    color: colors.neutral.gray900,
    fontWeight: "500",
  },
  subServicesSection: {
    marginBottom: 12,
  },
  expandToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#ecfdf5",
  },
  expandToggleText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  subServicesGrid: {
    marginTop: 8,
    gap: 6,
  },
  subServiceItem: {
    backgroundColor: colors.neutral.gray50,
    padding: 8,
    borderRadius: 8,
  },
  subServiceName: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  subServiceDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  serviceFooterRow: {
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
    fontWeight: "600",
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  selectBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 4,
  },
  selectBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.white,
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
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
    elevation: 8,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  stickyFooterTextCol: {
    flex: 1,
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
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    gap: 6,
  },
  stickyFooterBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
