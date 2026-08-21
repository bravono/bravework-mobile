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
  Briefcase,
  Layers,
  Sparkles,
  ChevronRight,
  Send,
  CheckCircle2,
  Tv,
  Smartphone,
  Palette,
  Gamepad2,
} from "lucide-react-native";

interface ServiceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: any;
  startingPrice: string;
  deliverables: string[];
}

const STUDIO_SERVICES: ServiceItem[] = [
  {
    id: "3d-animation",
    title: "3D Animation & Character Rigging",
    category: "3D & VFX",
    description: "High-fidelity 3D modeling, rigging, and cinematic character animation for commercials, films, and games.",
    icon: Sparkles,
    startingPrice: "₦250,000",
    deliverables: ["Custom 3D Model", "Full Body & Facial Rig", "Rendered 4K Video"],
  },
  {
    id: "web-mobile",
    title: "Full-Stack Web & Mobile Apps",
    category: "Software Development",
    description: "Custom React Native mobile apps and Next.js responsive web platforms with high-speed performance.",
    icon: Smartphone,
    startingPrice: "₦450,000",
    deliverables: ["iOS & Android App", "Web Dashboard", "REST / GraphQL API"],
  },
  {
    id: "vfx-cgi",
    title: "VFX & Commercial CGI",
    category: "Post-Production",
    description: "Visual effects compositing, 3D product visualization, and dynamic motion graphics for brand launches.",
    icon: Tv,
    startingPrice: "₦180,000",
    deliverables: ["Product Simulation", "Composited Video", "Social Cutdowns"],
  },
  {
    id: "game-art",
    title: "Game Art & Unreal Engine Assets",
    category: "Gaming & Metaverse",
    description: "AAA-quality game environments, modular props, real-time lighting, and Unreal Engine 5 setups.",
    icon: Gamepad2,
    startingPrice: "₦350,000",
    deliverables: ["Optimized Low-Poly Meshes", "4K PBR Textures", "UE5 Project File"],
  },
  {
    id: "brand-identity",
    title: "Brand Identity & UI/UX Design",
    category: "Creative Strategy",
    description: "Strategic logo design, cohesive design systems, Figma prototypes, and pitch decks.",
    icon: Palette,
    startingPrice: "₦120,000",
    deliverables: ["Design System Guidelines", "Interactive Prototype", "Vector Assets"],
  },
];

export default function StudioScreen() {
  const { user, promptAuthWithIntent, pendingAction, clearPendingAction } = useAuth();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [projectBrief, setProjectBrief] = useState("");
  const [clientBudget, setClientBudget] = useState("");
  const [inquirySent, setInquirySent] = useState(false);

  // Resume pending studio brief after login
  React.useEffect(() => {
    if (user && pendingAction?.type === "studio_brief") {
      const { budget, brief, serviceId } = pendingAction.payload;
      if (brief) setProjectBrief(brief);
      if (budget) setClientBudget(budget);
      if (serviceId) {
        const found = STUDIO_SERVICES.find((s) => s.id === serviceId);
        if (found) setSelectedService(found);
      }
      clearPendingAction();
      Alert.alert(
        "Welcome Back!",
        "Your project brief was preserved. Tap 'Submit Project Brief' below to complete your submission."
      );
    }
  }, [user, pendingAction]);

  const handleSendInquiry = () => {
    if (!projectBrief.trim()) {
      Alert.alert("Brief Required", "Please provide a short description of your project.");
      return;
    }

    if (!user) {
      promptAuthWithIntent({
        type: "studio_brief",
        title: selectedService ? `Project Brief: ${selectedService.title}` : "Studio Project Inquiry",
        payload: {
          serviceId: selectedService?.id,
          budget: clientBudget,
          brief: projectBrief,
        },
        targetTab: "studio",
      });
      return;
    }

    setInquirySent(true);
    setTimeout(() => {
      Alert.alert(
        "Project Inquiry Received",
        "Our creative studio directors will review your brief and send a custom proposal to your Dashboard Orders tab within 24 hours."
      );
      setProjectBrief("");
      setClientBudget("");
      setSelectedService(null);
      setInquirySent(false);
    }, 800);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Studio Hero Banner */}
      <View style={styles.heroSection}>
        <View style={styles.heroBadge}>
          <Sparkles color="#86efac" size={14} />
          <Text style={styles.heroBadgeText}>Professional Digital Solutions</Text>
        </View>
        <Text style={styles.heroTitle}>
          Bravework <Text style={{ color: colors.primary.light }}>Studio</Text>
        </Text>
        <Text style={styles.heroSubtitle}>
          Elevating brands through cutting-edge 3D Animation, VFX, Web, and Mobile experiences. Nigerian-born, globally trusted.
        </Text>
      </View>

      {/* Services List */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Core Expertise & Services</Text>
        <Text style={styles.sectionSubtitle}>
          Select a creative service below to request a tailored quote and timeline.
        </Text>

        {STUDIO_SERVICES.map((service) => {
          const isSelected = selectedService?.id === service.id;
          const IconComponent = service.icon;
          return (
            <TouchableOpacity
              key={service.id}
              style={[styles.serviceCard, isSelected && styles.serviceCardActive]}
              onPress={() => setSelectedService(isSelected ? null : service)}
              activeOpacity={0.8}
            >
              <View style={styles.serviceHeaderRow}>
                <View style={styles.serviceIconWrapper}>
                  <IconComponent color={colors.primary.DEFAULT} size={22} />
                </View>
                <View style={styles.serviceTitleCol}>
                  <Text style={styles.serviceCategory}>{service.category}</Text>
                  <Text style={styles.serviceTitleText}>{service.title}</Text>
                </View>
              </View>

              <Text style={styles.serviceDescText}>{service.description}</Text>

              <View style={styles.deliverablesBox}>
                <Text style={styles.deliverablesLabel}>Key Deliverables:</Text>
                {service.deliverables.map((deliv, idx) => (
                  <View key={idx} style={styles.delivRow}>
                    <CheckCircle2 color={colors.primary.DEFAULT} size={13} />
                    <Text style={styles.delivText}>{deliv}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.serviceFooterRow}>
                <View>
                  <Text style={styles.priceLabel}>Starting From</Text>
                  <Text style={styles.priceValue}>{service.startingPrice}</Text>
                </View>
                <View style={[styles.selectBtn, isSelected && styles.selectBtnActive]}>
                  <Text style={[styles.selectBtnText, isSelected && styles.selectBtnTextActive]}>
                    {isSelected ? "Selected" : "Request Quote"}
                  </Text>
                  <ChevronRight color={isSelected ? colors.neutral.white : colors.primary.DEFAULT} size={16} />
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Project Brief Submission Form */}
      <View style={styles.inquirySection}>
        <Text style={styles.inquiryTitle}>Start a Project With Us</Text>
        <Text style={styles.inquirySub}>
          {selectedService
            ? `Inquiring for: ${selectedService.title}`
            : "Select a service above or describe your custom creative requirements below."}
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Estimated Budget (Optional)</Text>
          <TextInput
            style={styles.textInput}
            value={clientBudget}
            onChangeText={setClientBudget}
            placeholder="e.g. ₦500,000 or $1,000"
            placeholderTextColor={colors.neutral.gray500}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Project Scope & Timeline</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={projectBrief}
            onChangeText={setProjectBrief}
            placeholder="Describe your vision, target audience, reference links, and target delivery date..."
            placeholderTextColor={colors.neutral.gray500}
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity
          style={styles.submitInquiryBtn}
          onPress={handleSendInquiry}
          disabled={inquirySent}
        >
          <Send color={colors.neutral.white} size={18} />
          <Text style={styles.submitInquiryBtnText}>
            {inquirySent ? "Submitting Inquiry..." : "Submit Project Brief"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  heroSection: {
    backgroundColor: colors.secondary.dark,
    padding: 24,
    paddingTop: 32,
    paddingBottom: 32,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0, 135, 81, 0.2)",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 135, 81, 0.4)",
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#86efac",
    textTransform: "uppercase",
    letterSpacing: 0.5,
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
  },
  sectionContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 16,
  },
  serviceCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  serviceCardActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: "#f0fdf4",
  },
  serviceHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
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
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
  },
  serviceTitleText: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginTop: 2,
  },
  serviceDescText: {
    fontSize: 13,
    color: colors.neutral.gray700,
    lineHeight: 18,
    marginBottom: 12,
  },
  deliverablesBox: {
    backgroundColor: colors.neutral.gray50,
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
    gap: 4,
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
    backgroundColor: "#ecfdf5",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: "#a7f3d0",
  },
  selectBtnActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  selectBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  selectBtnTextActive: {
    color: colors.neutral.white,
  },
  inquirySection: {
    backgroundColor: colors.neutral.white,
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 40,
  },
  inquiryTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  inquirySub: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 16,
    lineHeight: 16,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  submitInquiryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  submitInquiryBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
});
