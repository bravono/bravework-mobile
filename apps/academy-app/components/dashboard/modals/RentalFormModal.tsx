import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { Laptop, Cpu, Layers, HardDrive, DollarSign, X } from "lucide-react-native";
import { Rental } from "../../../types/dashboard";
import { KOBO_PER_NAIRA } from "../../../utils/formatters";

interface RentalFormModalProps {
  visible: boolean;
  rentalToEdit: Rental | null;
  onClose: () => void;
  onSave: (rentalData: Record<string, any>) => Promise<void>;
}

const DEVICE_TYPES = ["Laptop", "Workstation", "Camera Rig", "Studio Space", "Audio Gear", "Other"];

export default function RentalFormModal({
  visible,
  rentalToEdit,
  onClose,
  onSave,
}: RentalFormModalProps) {
  const [deviceName, setDeviceName] = useState<string>("");
  const [deviceType, setDeviceType] = useState<string>("Laptop");
  const [hourlyRateNaira, setHourlyRateNaira] = useState<string>("");
  const [processor, setProcessor] = useState<string>("");
  const [ram, setRam] = useState<string>("");
  const [storage, setStorage] = useState<string>("");
  const [systemType, setSystemType] = useState<string>("Windows");
  const [description, setDescription] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (rentalToEdit) {
      setDeviceName(rentalToEdit.deviceName || "");
      setDeviceType(rentalToEdit.deviceType || "Laptop");
      setHourlyRateNaira(rentalToEdit.hourlyRate ? String(rentalToEdit.hourlyRate / KOBO_PER_NAIRA) : "");
      setProcessor(rentalToEdit.processor || "");
      setRam(rentalToEdit.ram || "");
      setStorage(rentalToEdit.storage || "");
      setSystemType(rentalToEdit.systemType || "Windows");
      setDescription(rentalToEdit.description || "");
    } else {
      setDeviceName("");
      setDeviceType("Laptop");
      setHourlyRateNaira("");
      setProcessor("");
      setRam("");
      setStorage("");
      setSystemType("Windows");
      setDescription("");
    }
  }, [rentalToEdit, visible]);

  const handleSubmit = async () => {
    if (!deviceName.trim()) {
      Alert.alert("Validation Error", "Device Name is required.");
      return;
    }
    const rateNum = parseFloat(hourlyRateNaira);
    if (isNaN(rateNum) || rateNum <= 0) {
      Alert.alert("Validation Error", "Please provide a valid hourly rate.");
      return;
    }

    setLoading(true);
    try {
      await onSave({
        deviceName: deviceName.trim(),
        deviceType,
        hourlyRate: Math.round(rateNum * KOBO_PER_NAIRA), // store in kobo
        processor: processor.trim(),
        ram: ram.trim(),
        storage: storage.trim(),
        systemType,
        description: description.trim(),
        status: "active",
      });
      Alert.alert("Success", rentalToEdit ? "Listing updated successfully." : "New device listed successfully.");
      onClose();
    } catch (error: any) {
      Alert.alert("Submission Error", error.message || "Failed to save rental listing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View style={styles.headerTitleRow}>
              <Laptop color={colors.primary.DEFAULT} size={22} />
              <Text style={styles.modalTitle}>
                {rentalToEdit ? "Edit Rental Listing" : "List New Hardware / Space"}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={22} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Device / Space Name</Text>
              <TextInput
                style={styles.textInput}
                value={deviceName}
                onChangeText={setDeviceName}
                placeholder="e.g. Dell XPS 15 RTX 4070"
                placeholderTextColor={colors.neutral.gray500}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Category / Type</Text>
              <View style={styles.typeSelectorRow}>
                {DEVICE_TYPES.map((type) => {
                  const isSelected = deviceType === type;
                  return (
                    <TouchableOpacity
                      key={type}
                      style={[styles.typePill, isSelected && styles.typePillActive]}
                      onPress={() => setDeviceType(type)}
                    >
                      <Text style={[styles.typePillText, isSelected && styles.typePillTextActive]}>{type}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Hourly Rate (₦)</Text>
              <View style={styles.iconInputWrapper}>
                <DollarSign color={colors.neutral.gray500} size={18} />
                <TextInput
                  style={styles.iconTextInput}
                  value={hourlyRateNaira}
                  onChangeText={setHourlyRateNaira}
                  placeholder="e.g. 2500"
                  placeholderTextColor={colors.neutral.gray500}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.rowTwoCols}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Processor (CPU)</Text>
                <View style={styles.iconInputWrapper}>
                  <Cpu color={colors.neutral.gray500} size={16} />
                  <TextInput
                    style={styles.iconTextInput}
                    value={processor}
                    onChangeText={setProcessor}
                    placeholder="e.g. i7-13700H"
                    placeholderTextColor={colors.neutral.gray500}
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Memory (RAM)</Text>
                <View style={styles.iconInputWrapper}>
                  <Layers color={colors.neutral.gray500} size={16} />
                  <TextInput
                    style={styles.iconTextInput}
                    value={ram}
                    onChangeText={setRam}
                    placeholder="e.g. 32GB"
                    placeholderTextColor={colors.neutral.gray500}
                  />
                </View>
              </View>
            </View>

            <View style={styles.rowTwoCols}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Storage (SSD/HDD)</Text>
                <View style={styles.iconInputWrapper}>
                  <HardDrive color={colors.neutral.gray500} size={16} />
                  <TextInput
                    style={styles.iconTextInput}
                    value={storage}
                    onChangeText={setStorage}
                    placeholder="e.g. 1TB NVMe"
                    placeholderTextColor={colors.neutral.gray500}
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Operating System</Text>
                <TextInput
                  style={styles.textInput}
                  value={systemType}
                  onChangeText={setSystemType}
                  placeholder="Windows / Mac / Linux"
                  placeholderTextColor={colors.neutral.gray500}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description & Terms</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Mention software installed (Blender, Premiere, Unreal Engine, etc.) and location details..."
                placeholderTextColor={colors.neutral.gray500}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color={colors.neutral.white} size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {rentalToEdit ? "Update Listing" : "Publish Listing"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  scrollBody: {
    paddingBottom: 24,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  typeSelectorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  typePill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.neutral.gray100,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  typePillActive: {
    backgroundColor: "#ecfdf5",
    borderColor: colors.primary.DEFAULT,
  },
  typePillText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  typePillTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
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
  iconInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  iconTextInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  rowTwoCols: {
    flexDirection: "row",
    gap: 10,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: "top",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
  },
  cancelButtonText: {
    color: colors.neutral.gray900,
    fontWeight: "bold",
    fontSize: 14,
  },
  submitButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
  },
  submitButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
});
