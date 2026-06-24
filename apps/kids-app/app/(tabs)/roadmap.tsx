import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";

export default function RoadmapScreen() {
  const steps = [
    { title: "Alphabet Island 🏝️", completed: true, color: colors.kids.secondary },
    { title: "Number Jungle 🌳", completed: false, color: colors.kids.orange },
    { title: "Spelling Volcano 🌋", completed: false, color: colors.kids.accent },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Your Learning Journey</Text>
      <Text style={styles.subtitle}>Complete lessons to unlock new islands!</Text>

      <View style={styles.timeline}>
        {steps.map((step, idx) => (
          <View key={step.title} style={styles.stepContainer}>
            <View style={styles.nodeColumn}>
              <View style={[styles.nodeCircle, { backgroundColor: step.color }]}>
                <Text style={styles.nodeNum}>{idx + 1}</Text>
              </View>
              {idx < steps.length - 1 && <View style={styles.nodeLine} />}
            </View>
            <View style={styles.stepCard}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.statusText}>
                {step.completed ? "✅ Completed!" : "🔒 Locked"}
              </Text>
              {!step.completed && (
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: step.color }]}>
                  <Text style={styles.actionBtnText}>Unlock</Text>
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
    fontWeight: "950",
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
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  actionBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
});
