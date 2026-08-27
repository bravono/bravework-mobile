import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { colors } from "@bravework/theme";
import { useAuth } from "../../context/auth";
import { Lock, Check } from "lucide-react-native";

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  color: string;
}

const MILESTONES: Milestone[] = [
  { id: "milestone-1", title: "Alphabet Island", completed: true, color: colors.kids.secondary },
  { id: "milestone-2", title: "Number Jungle", completed: false, color: colors.kids.orange },
  { id: "milestone-3", title: "Spelling Volcano", completed: false, color: colors.kids.accent },
];

export default function KidsLearnScreen() {
  const { user, promptAuthWithIntent, pendingAction, clearPendingAction } = useAuth();
  const [milestones, setMilestones] = useState<Milestone[]>(MILESTONES);

  // Resume pending milestone unlock after parent login
  useEffect(() => {
    if (user && pendingAction?.type === "unlock_milestone") {
      const { milestoneId } = pendingAction.payload;
      setMilestones((prev) =>
        prev.map((m) => (m.id === milestoneId ? { ...m, completed: true } : m))
      );
      const found = milestones.find((m) => m.id === milestoneId);
      clearPendingAction();
      Alert.alert(
        "Milestone Unlocked!",
        "Parents: Your account has unlocked: " + (found?.title || "Milestone") + " for your child."
      );
    }
  }, [user, pendingAction]);

  const handleUnlockMilestone = (step: Milestone) => {
    if (!user) {
      promptAuthWithIntent({
        type: "unlock_milestone",
        title: "Unlock milestone: " + step.title,
        payload: {
          milestoneId: step.id,
        },
        targetTab: "learn",
      });
      return;
    }

    setMilestones((prev) =>
      prev.map((m) => (m.id === step.id ? { ...m, completed: true } : m))
    );
    Alert.alert("Success!", "Parents: You have unlocked: " + step.title);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Your Learning Journey</Text>
      <Text style={styles.subtitle}>Complete lessons to unlock new islands!</Text>

      <View style={styles.timeline}>
        {milestones.map((step, idx) => (
          <View key={step.id} style={styles.stepContainer}>
            <View style={styles.nodeColumn}>
              <View style={[styles.nodeCircle, { backgroundColor: step.color }]}>
                {step.completed ? (
                  <Check color={colors.neutral.white} size={20} strokeWidth={3} />
                ) : (
                  <Text style={styles.nodeNum}>{idx + 1}</Text>
                )}
              </View>
              {idx < milestones.length - 1 && <View style={styles.nodeLine} />}
            </View>
            <View style={styles.stepCard}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.statusText}>
                {step.completed ? "Completed!" : "Locked"}
              </Text>
              {!step.completed && (
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: step.color }]}
                  onPress={() => handleUnlockMilestone(step)}
                >
                  <Lock color={colors.neutral.white} size={12} style={styles.btnIcon} />
                  <Text style={styles.actionBtnText}>Unlock Milestone</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  contentContainer: {
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: colors.neutral.gray500,
    marginBottom: 32,
    textAlign: "center",
  },
  timeline: {
    paddingHorizontal: 8,
  },
  stepContainer: {
    flexDirection: "row",
    marginBottom: 24,
  },
  nodeColumn: {
    alignItems: "center",
    marginRight: 16,
  },
  nodeCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.neutral.white,
    elevation: 4,
  },
  nodeNum: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 18,
  },
  nodeLine: {
    width: 6,
    flex: 1,
    backgroundColor: colors.kids.pinkLight,
    marginVertical: 4,
    borderRadius: 3,
  },
  stepCard: {
    flex: 1,
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray500,
    marginBottom: 12,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: "flex-start",
    gap: 6,
  },
  btnIcon: {
    marginRight: 2,
  },
  actionBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
});
