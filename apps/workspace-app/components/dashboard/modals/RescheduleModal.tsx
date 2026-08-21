import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { Calendar, Clock, X } from "lucide-react-native";
import { Booking } from "../../../types/dashboard";

interface RescheduleModalProps {
  visible: boolean;
  booking: Booking | null;
  onClose: () => void;
  onReschedule: (startTime: string, durationHours: string) => Promise<void>;
}

export default function RescheduleModal({
  visible,
  booking,
  onClose,
  onReschedule,
}: RescheduleModalProps) {
  const [startTime, setStartTime] = useState<string>("");
  const [durationHours, setDurationHours] = useState<string>("1");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (booking) {
      const dateStr = booking.startTime
        ? new Date(booking.startTime).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16);
      setStartTime(dateStr);
      setDurationHours("1");
    }
  }, [booking, visible]);

  const handleSubmit = async () => {
    if (!startTime.trim()) {
      Alert.alert("Time Required", "Please specify the new start time.");
      return;
    }
    const hoursNum = parseInt(durationHours, 10);
    if (isNaN(hoursNum) || hoursNum < 1 || hoursNum > 168) {
      Alert.alert("Invalid Duration", "Duration must be between 1 and 168 hours.");
      return;
    }

    setLoading(true);
    try {
      await onReschedule(startTime.trim(), durationHours.trim());
      Alert.alert("Booking Rescheduled", "Your booking time has been updated successfully.");
      onClose();
    } catch (error: any) {
      Alert.alert("Reschedule Failed", error.message || "Failed to update booking schedule.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.headerRow}>
            <View style={styles.titleWithIcon}>
              <Calendar color={colors.primary.DEFAULT} size={20} />
              <Text style={styles.titleText}>Reschedule Booking</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <X color={colors.neutral.gray500} size={20} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitleText}>
            Specify the new start datetime (YYYY-MM-DDTHH:MM) and duration in hours.
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>New Start Date & Time</Text>
            <View style={styles.inputWrapper}>
              <Calendar color={colors.neutral.gray500} size={18} />
              <TextInput
                style={styles.textInput}
                value={startTime}
                onChangeText={setStartTime}
                placeholder="YYYY-MM-DDTHH:MM"
                placeholderTextColor={colors.neutral.gray500}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Duration (Hours)</Text>
            <View style={styles.inputWrapper}>
              <Clock color={colors.neutral.gray500} size={18} />
              <TextInput
                style={styles.textInput}
                value={durationHours}
                onChangeText={setDurationHours}
                placeholder="1"
                placeholderTextColor={colors.neutral.gray500}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={loading}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={colors.neutral.white} size="small" />
              ) : (
                <Text style={styles.saveButtonText}>Update Schedule</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    width: "100%",
    maxWidth: 400,
    padding: 20,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  titleWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  titleText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  subtitleText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 16,
    lineHeight: 18,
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
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  textInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
  },
  cancelButtonText: {
    color: colors.neutral.gray900,
    fontWeight: "bold",
    fontSize: 13,
  },
  saveButton: {
    flex: 1.5,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
  },
  saveButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
});
