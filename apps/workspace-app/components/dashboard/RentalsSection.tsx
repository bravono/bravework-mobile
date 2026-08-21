import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import { Laptop, Plus, Cpu, Layers, HardDrive, ShieldCheck, Edit, Trash2 } from "lucide-react-native";
import { Rental } from "../../types/dashboard";
import { formatNaira, getStatusStyle } from "../../utils/formatters";

interface RentalsSectionProps {
  rentals: Rental[];
  isUserVerified?: boolean;
  onListDevicePress: () => void;
  onEditRentalPress: (rental: Rental) => void;
  onDeleteRentalPress: (rentalId: number) => void;
}

export default function RentalsSection({
  rentals,
  isUserVerified,
  onListDevicePress,
  onEditRentalPress,
  onDeleteRentalPress,
}: RentalsSectionProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>My Device Listings ({rentals.length})</Text>
        <TouchableOpacity style={styles.listButton} onPress={onListDevicePress} activeOpacity={0.8}>
          <Plus color={colors.neutral.white} size={16} />
          <Text style={styles.listButtonText}>List Device</Text>
        </TouchableOpacity>
      </View>

      {rentals.length === 0 ? (
        <View style={styles.emptyCard}>
          <Laptop color={colors.neutral.gray500} size={36} />
          <Text style={styles.emptyTitle}>No Hardware Listed</Text>
          <Text style={styles.emptySubtitle}>
            Earn passive income by listing your high-performance laptops, GPU rigs, or studio spaces.
          </Text>
          <TouchableOpacity style={styles.emptyListBtn} onPress={onListDevicePress}>
            <Text style={styles.emptyListBtnText}>List Your First Device</Text>
          </TouchableOpacity>
        </View>
      ) : (
        rentals.map((rental) => {
          const statusStyle = getStatusStyle(rental.status);
          return (
            <View key={rental.id} style={styles.rentalCard}>
              <View style={styles.cardHeader}>
                <View style={styles.deviceInfoCol}>
                  <Text style={styles.deviceNameText}>{rental.deviceName}</Text>
                  <View style={styles.badgesRow}>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>{rental.deviceType}</Text>
                    </View>
                    {isUserVerified && (
                      <View style={styles.verifiedBadge}>
                        <ShieldCheck color={colors.primary.DEFAULT} size={12} />
                        <Text style={styles.verifiedBadgeText}>Verified</Text>
                      </View>
                    )}
                    {rental.isPartner && (
                      <View style={styles.partnerBadge}>
                        <Text style={styles.partnerBadgeText}>Partner</Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.rateCol}>
                  <Text style={styles.rateValue}>{formatNaira(rental.hourlyRate)}</Text>
                  <Text style={styles.rateUnit}>/ hour</Text>
                </View>
              </View>

              {rental.description ? (
                <Text style={styles.descText} numberOfLines={2}>
                  {rental.description}
                </Text>
              ) : null}

              {/* Hardware Specs Pills */}
              <View style={styles.specsGrid}>
                {rental.processor ? (
                  <View style={styles.specPill}>
                    <Cpu color="#2563eb" size={13} />
                    <Text style={styles.specPillText} numberOfLines={1}>
                      {rental.processor}
                    </Text>
                  </View>
                ) : null}

                {rental.ram ? (
                  <View style={styles.specPill}>
                    <Layers color="#7c3aed" size={13} />
                    <Text style={styles.specPillText}>{rental.ram}</Text>
                  </View>
                ) : null}

                {rental.storage ? (
                  <View style={styles.specPill}>
                    <HardDrive color="#d97706" size={13} />
                    <Text style={styles.specPillText}>{rental.storage}</Text>
                  </View>
                ) : null}

                {rental.systemType ? (
                  <View style={styles.specPill}>
                    <Laptop color={colors.primary.DEFAULT} size={13} />
                    <Text style={styles.specPillText}>{rental.systemType}</Text>
                  </View>
                ) : null}
              </View>

              {/* Card Footer */}
              <View style={styles.cardFooter}>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: statusStyle.bg, borderColor: statusStyle.border },
                  ]}
                >
                  <Text style={[styles.statusPillText, { color: statusStyle.text }]}>
                    {rental.status === "active" ? "Available / In Use" : "Offline"}
                  </Text>
                </View>

                <View style={styles.actionButtonsRow}>
                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={() => onEditRentalPress(rental)}
                  >
                    <Edit color={colors.secondary.DEFAULT} size={16} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={() => onDeleteRentalPress(rental.id)}
                  >
                    <Trash2 color={colors.status.danger} size={16} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  listButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 4,
  },
  listButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  rentalCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 12,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  deviceInfoCol: {
    flex: 1,
    marginRight: 10,
  },
  deviceNameText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 6,
  },
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  typeBadge: {
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "600",
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#a7f3d0",
  },
  verifiedBadgeText: {
    fontSize: 10,
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  partnerBadge: {
    backgroundColor: "#eff6ff",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  partnerBadgeText: {
    fontSize: 10,
    color: "#2563eb",
    fontWeight: "bold",
  },
  rateCol: {
    alignItems: "flex-end",
  },
  rateValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  rateUnit: {
    fontSize: 10,
    color: colors.neutral.gray500,
  },
  descText: {
    fontSize: 13,
    color: colors.neutral.gray700,
    lineHeight: 18,
    marginBottom: 12,
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  specPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  specPillText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  actionButtonsRow: {
    flexDirection: "row",
    gap: 8,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 4,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 16,
  },
  emptyListBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  emptyListBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
});
