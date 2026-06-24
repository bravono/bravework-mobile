import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";

export default function RentalsScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Rentals Marketplace</Text>
        <Text style={styles.headerSubtitle}>Rent camera rigs, laptops, and studio spaces locally.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Nearby</Text>
        
        {/* Mock rental asset card */}
        <View style={styles.card}>
          <Text style={styles.deviceType}>Studio Space</Text>
          <Text style={styles.deviceName}>Bravework Creative Studio Hub</Text>
          <Text style={styles.specs}>High speed internet • Backup generator • 3D Workstations</Text>
          
          <View style={styles.footerRow}>
            <View>
              <Text style={styles.priceLabel}>Hourly Rate</Text>
              <Text style={styles.priceValue}>₦12,500/hr</Text>
            </View>
            <TouchableOpacity style={styles.button}>
              <Text style={styles.buttonText}>Book Space</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  header: {
    padding: 24,
    backgroundColor: colors.secondary.DEFAULT,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.neutral.gray200,
    lineHeight: 20,
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 16,
  },
  card: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  deviceType: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.dark,
    marginBottom: 8,
  },
  specs: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 16,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 12,
  },
  priceLabel: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  button: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
});
