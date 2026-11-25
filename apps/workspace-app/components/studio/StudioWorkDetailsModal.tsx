import React from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Linking,
} from "react-native";
import { colors } from "@bravework/theme";
import { ChevronRight, ExternalLink, Layers, X } from "lucide-react-native";
import type { StudioWorkRow } from "@bravework/api-client";

export interface StudioWorkDetailsModalProps {
  visible: boolean;
  work: StudioWorkRow | null;
  onClose: () => void;
  onRequestSimilar?: () => void;
}

/** In-app details for one featured studio project (from the database). */
export default function StudioWorkDetailsModal({
  visible,
  work,
  onClose,
  onRequestSimilar,
}: StudioWorkDetailsModalProps) {
  if (!work) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Layers color={colors.primary.DEFAULT} size={18} />
            </View>
            <View style={{ flex: 1 }}>
              {work.category ? <Text style={styles.category}>{work.category}</Text> : null}
              <Text style={styles.title} numberOfLines={2}>
                {work.title}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel="Close">
              <X color={colors.neutral.gray700} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {work.client || work.year ? (
              <Text style={styles.meta}>
                {[work.client ? `Client: ${work.client}` : null, work.year].filter(Boolean).join(" • ")}
              </Text>
            ) : null}

            {work.description ? <Text style={styles.description}>{work.description}</Text> : null}

            {work.tools.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Tools used</Text>
                <View style={styles.chipRow}>
                  {work.tools.map((tool, idx) => (
                    <View key={idx} style={styles.chip}>
                      <Text style={styles.chipText}>{tool}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {work.linkUrl ? (
              <TouchableOpacity
                style={styles.linkRow}
                onPress={() => Linking.openURL(work.linkUrl as string).catch(() => {})}
              >
                <ExternalLink color={colors.primary.DEFAULT} size={14} />
                <Text style={styles.linkText}>Open the live project</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>

          {onRequestSimilar ? (
            <TouchableOpacity style={styles.ctaBtn} onPress={onRequestSimilar} activeOpacity={0.85}>
              <Text style={styles.ctaBtnText}>Request something like this</Text>
              <ChevronRight color={colors.neutral.white} size={16} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 10,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  category: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    paddingBottom: 12,
  },
  meta: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray600,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.neutral.gray700,
  },
  section: {
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    backgroundColor: colors.neutral.gray100,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
  },
  linkText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 6,
  },
  ctaBtnText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
