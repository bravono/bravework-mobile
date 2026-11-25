import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "@bravework/theme";
import { X } from "lucide-react-native";

export type HubEditorKind = "pass" | "refreshment";

const CATEGORIES = ["SNACKS", "BEVERAGES", "MEALS"] as const;

export interface HubEditorModalProps {
  visible: boolean;
  kind: HubEditorKind;
  /** Existing row when editing, null when creating. */
  item: Record<string, any> | null;
  onClose: () => void;
  /** Persists the row; resolves when the API accepted it. */
  onSubmit: (values: Record<string, any>) => Promise<void>;
}

/**
 * Create / update form for a standalone Starlink Wi-Fi pass or a lounge
 * refreshment. Both live in the database, so the Hub can add and edit them
 * without a release.
 */
export default function HubItemEditorModal({
  visible,
  kind,
  item,
  onClose,
  onSubmit,
}: HubEditorModalProps) {
  const isPass = kind === "pass";
  const isEditing = !!item;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceNaira, setPriceNaira] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [badge, setBadge] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("SNACKS");
  const [wifiMinutesReward, setWifiMinutesReward] = useState("30");
  const [isAvailable, setIsAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setError(null);
    setSaving(false);
    setName(String(item?.name ?? ""));
    setDescription(String(item?.description ?? ""));
    const priceKobo = Number(item?.price_kobo ?? item?.priceKobo ?? 0);
    setPriceNaira(priceKobo ? String(Math.round(priceKobo / 100)) : "");
    setDurationMinutes(String(item?.duration_minutes ?? item?.durationMinutes ?? ""));
    setBadge(String(item?.badge ?? ""));
    const rawCategory = String(item?.category ?? "SNACKS").toUpperCase();
    setCategory((CATEGORIES as readonly string[]).includes(rawCategory) ? (rawCategory as any) : "SNACKS");
    setWifiMinutesReward(String(item?.wifi_minutes_reward ?? 30));
    setIsAvailable(Boolean(item?.is_available ?? item?.isAvailable ?? true));
  }, [visible, item]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Give it a name.");
      return;
    }
    const price = Number(priceNaira.replace(/[^\d.]/g, ""));
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a price in naira.");
      return;
    }

    const values: Record<string, any> = {
      name: name.trim(),
      description: description.trim(),
      price_kobo: Math.round(price * 100),
      is_available: isAvailable,
    };

    if (isPass) {
      const duration = Number(durationMinutes);
      if (!Number.isFinite(duration) || duration <= 0) {
        setError("Enter how many minutes the pass lasts.");
        return;
      }
      values.duration_minutes = Math.round(duration);
      values.badge = badge.trim();
    } else {
      values.category = category;
      values.wifi_minutes_reward = Math.max(0, Number(wifiMinutesReward) || 0);
    }

    setSaving(true);
    try {
      await onSubmit(values);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const title = isPass
    ? isEditing
      ? "Edit Wi-Fi pass"
      : "New Wi-Fi pass"
    : isEditing
    ? "Edit refreshment"
    : "New refreshment";

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
              <X color={colors.neutral.gray700} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder={isPass ? "e.g. 6 Hours Deep Work Pass" : "e.g. Chilled Zobo Drink"}
              placeholderTextColor={colors.neutral.gray500}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={description}
              onChangeText={setDescription}
              placeholder="Short description shown to customers"
              placeholderTextColor={colors.neutral.gray500}
              multiline
            />

            <Text style={styles.label}>Price (₦)</Text>
            <TextInput
              style={styles.input}
              value={priceNaira}
              onChangeText={setPriceNaira}
              keyboardType="numeric"
              placeholder="1200"
              placeholderTextColor={colors.neutral.gray500}
            />

            {isPass ? (
              <>
                <Text style={styles.label}>Duration (minutes)</Text>
                <TextInput
                  style={styles.input}
                  value={durationMinutes}
                  onChangeText={setDurationMinutes}
                  keyboardType="numeric"
                  placeholder="180"
                  placeholderTextColor={colors.neutral.gray500}
                />

                <Text style={styles.label}>Badge (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={badge}
                  onChangeText={setBadge}
                  placeholder="Most Popular"
                  placeholderTextColor={colors.neutral.gray500}
                />
              </>
            ) : (
              <>
                <Text style={styles.label}>Category</Text>
                <View style={styles.chipRow}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.chip, category === cat && styles.chipActive]}
                      onPress={() => setCategory(cat)}
                    >
                      <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                        {cat.charAt(0) + cat.slice(1).toLowerCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Wi-Fi minutes awarded with this order</Text>
                <TextInput
                  style={styles.input}
                  value={wifiMinutesReward}
                  onChangeText={setWifiMinutesReward}
                  keyboardType="numeric"
                  placeholder="30"
                  placeholderTextColor={colors.neutral.gray500}
                />
              </>
            )}

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Available for ordering</Text>
              <Switch value={isAvailable} onValueChange={setIsAvailable} />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}
          </ScrollView>

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color={colors.neutral.white} />
            ) : (
              <Text style={styles.saveBtnText}>{isEditing ? "Save changes" : "Create"}</Text>
            )}
          </TouchableOpacity>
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
    maxHeight: "88%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  body: {
    paddingBottom: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    textTransform: "uppercase",
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  multiline: {
    minHeight: 70,
    textAlignVertical: "top",
  },
  chipRow: {
    flexDirection: "row",
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: colors.neutral.gray100,
  },
  chipActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  chipTextActive: {
    color: colors.neutral.white,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.gray800,
  },
  error: {
    marginTop: 10,
    fontSize: 12,
    color: "#b91c1c",
  },
  saveBtn: {
    marginTop: 12,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
});
