import React, { useEffect } from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from "react-native";
import { colors } from "@bravework/theme";
import { useAuth } from "../../context/auth";
import { Compass, Users, Sparkles, MapPin } from "lucide-react-native";

interface Project {
  id: string;
  title: string;
  creator: string;
  category: string;
}

const COMMUNITY_PROJECTS: Project[] = [
  { id: "p-1", title: "3D Dinosaur Chase", creator: "Maya (Age 10)", category: "3D Animation" },
  { id: "p-2", title: "Galaxy Adventure Game", creator: "Amina (Age 8)", category: "Coding" },
  { id: "p-3", title: "Robot Synth Soundtrack", creator: "Chidi (Age 11)", category: "Music Production" },
];

export default function KidsHubScreen() {
  const { user, promptAuthWithIntent, pendingAction, clearPendingAction } = useAuth();

  // Resume pending club signup after parent login
  useEffect(() => {
    if (user && pendingAction?.type === "join_club") {
      clearPendingAction();
      Alert.alert(
        "Welcome to the Club!",
        "Parents: Your child has successfully joined the Bravework Kids Coding Club. Welcome!"
      );
    }
  }, [user, pendingAction]);

  const handleJoinClub = () => {
    if (!user) {
      promptAuthWithIntent({
        type: "join_club",
        title: "Join Bravework Kids Coding Club",
        payload: {},
        targetTab: "hub",
      });
      return;
    }

    Alert.alert("Success!", "Parents: Your child has joined the Kids Coding Club.");
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Welcome Section */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Kids Creative Hub</Text>
        <Text style={styles.heroSubtitle}>
          See what other creators are building, or join physical hub activities.
        </Text>
      </View>

      {/* Community Showcase */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Community Showcase</Text>
        {COMMUNITY_PROJECTS.map((proj) => (
          <View key={proj.id} style={styles.projectCard}>
            <View style={styles.projectInfo}>
              <Sparkles color={colors.kids.accent} size={20} />
              <View style={styles.projectText}>
                <Text style={styles.projectTitleText}>{proj.title}</Text>
                <Text style={styles.projectMetaText}>
                  Created by {proj.creator} | {proj.category}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Hub Locations/Activities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Physical Hub Zones</Text>
        <View style={styles.zoneCard}>
          <MapPin color={colors.kids.secondary} size={20} />
          <View style={styles.zoneText}>
            <Text style={styles.zoneName}>Animation Zone</Text>
            <Text style={styles.zoneDesc}>
              Equipped with drawing tablets to bring your character sketches to life.
            </Text>
          </View>
        </View>

        <View style={styles.zoneCard}>
          <MapPin color={colors.kids.primary} size={20} />
          <View style={styles.zoneText}>
            <Text style={styles.zoneName}>Coding Lounge</Text>
            <Text style={styles.zoneDesc}>
              Learn game development, Scratch, and Python with expert instruction.
            </Text>
          </View>
        </View>

        <View style={styles.zoneCard}>
          <MapPin color={colors.kids.orange} size={20} />
          <View style={styles.zoneText}>
            <Text style={styles.zoneName}>Parents Workspace</Text>
            <Text style={styles.zoneDesc}>
              Dedicated workstation desks, coffee bar, and fast WiFi while kids create.
            </Text>
          </View>
        </View>
      </View>

      {/* Join Action Card */}
      <View style={styles.actionSection}>
        <View style={styles.actionCard}>
          <Compass color={colors.kids.accent} size={32} />
          <Text style={styles.actionCardTitle}>Bravework Coding Club</Text>
          <Text style={styles.actionCardDesc}>
            Join monthly offline coding sessions and animation projects at our physical hub.
          </Text>
          <TouchableOpacity style={styles.actionBtn} onPress={handleJoinClub}>
            <Users color={colors.neutral.white} size={16} />
            <Text style={styles.actionBtnText}>Join Coding Club</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  hero: {
    padding: 24,
    backgroundColor: colors.neutral.white,
    borderBottomWidth: 4,
    borderBottomColor: colors.kids.pinkLight,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 14,
    color: colors.neutral.gray500,
    lineHeight: 20,
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 14,
  },
  projectCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    marginBottom: 12,
  },
  projectInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  projectText: {
    flex: 1,
  },
  projectTitleText: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  projectMetaText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    fontWeight: "bold",
    marginTop: 2,
  },
  zoneCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  zoneText: {
    flex: 1,
  },
  zoneName: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  zoneDesc: {
    fontSize: 12,
    color: colors.neutral.gray500,
    lineHeight: 16,
  },
  actionSection: {
    padding: 24,
    paddingBottom: 40,
  },
  actionCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 24,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
    alignItems: "center",
    textAlign: "center",
  },
  actionCardTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginTop: 10,
    marginBottom: 6,
  },
  actionCardDesc: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 16,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.kids.accent,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderBottomWidth: 4,
    borderBottomColor: "#9d174d",
  },
  actionBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 14,
  },
});
