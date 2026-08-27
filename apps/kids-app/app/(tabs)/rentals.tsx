import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import { colors } from "@bravework/theme";
import { useAuth } from "../../context/auth";
import {
  Laptop,
  Cpu,
  Layers,
  HardDrive,
  ShieldCheck,
  CalendarCheck,
  Search,
  MapPin,
  X,
  CreditCard,
} from "lucide-react-native";

type RentalsTab = "inventory" | "bookings";

interface InventoryDevice {
  id: string;
  name: string;
  category: "Laptop" | "Workstation" | "Studio Space" | "Camera Rig";
  hourlyRate: string;
  hourlyRateNum: number;
  processor: string;
  ram: string;
  storage: string;
  gpu?: string;
  location: string;
  isVerified: boolean;
  isPartner: boolean;
  available: boolean;
  description: string;
}

const INVENTORY_DEVICES: InventoryDevice[] = [
  {
    id: "dev-1",
    name: "Dell XPS 15 (RTX 4070 / 32GB RAM)",
    category: "Laptop",
    hourlyRate: "NGN 3,500/hr",
    hourlyRateNum: 3500,
    processor: "Intel Core i7-13700H",
    ram: "32GB DDR5",
    storage: "1TB NVMe SSD",
    gpu: "NVIDIA RTX 4070 8GB",
    location: "Bravework Studio Hub (Desk 04)",
    isVerified: true,
    isPartner: true,
    available: true,
    description: "Pre-installed with Blender, Unreal Engine, Adobe Creative Cloud, and DaVinci Resolve.",
  },
  {
    id: "dev-2",
    name: "Custom Threadripper Pro Render Station",
    category: "Workstation",
    hourlyRate: "NGN 6,000/hr",
    hourlyRateNum: 6000,
    processor: "AMD Threadripper 5975WX",
    ram: "128GB ECC RAM",
    storage: "4TB NVMe Raid",
    gpu: "Dual RTX 4090 24GB",
    location: "Studio Render Suite 01",
    isVerified: true,
    isPartner: false,
    available: true,
    description: "Ultra heavy render node for complex fluid dynamics, game engine baking, and exports.",
  },
  {
    id: "dev-3",
    name: "Acoustic Audio & Motion Capture Studio",
    category: "Studio Space",
    hourlyRate: "NGN 12,500/hr",
    hourlyRateNum: 12500,
    processor: "M2 Max Mac Studio",
    ram: "64GB RAM",
    storage: "2TB SSD",
    location: "Bravework Hub - Studio A",
    isVerified: true,
    isPartner: true,
    available: true,
    description: "Treated sound isolation booth with microphones, cameras, and green screen backdrop.",
  },
];

export default function KidsRentalsScreen() {
  const { user, promptAuthWithIntent, pendingAction, clearPendingAction } = useAuth();
  const [activeTab, setActiveTab] = useState<RentalsTab>("inventory");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Booking Modal State
  const [bookingDevice, setBookingDevice] = useState<InventoryDevice | null>(null);
  const [durationHours, setDurationHours] = useState("2");
  const [bookingDate, setBookingDate] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );

  // Resume pending hardware booking after parent login
  useEffect(() => {
    if (user && pendingAction?.type === "book_hardware") {
      const { deviceId, date, hours } = pendingAction.payload;
      if (date) setBookingDate(date);
      if (hours) setDurationHours(hours);
      const found = INVENTORY_DEVICES.find((d) => d.id === deviceId);
      if (found) {
        setBookingDevice(found);
      }
      clearPendingAction();
      Alert.alert(
        "Welcome Back Parents!",
        "Your reservation request for " + (found?.name || "Equipment") + " has been restored. Tap Confirm to book."
      );
    }
  }, [user, pendingAction]);

  const categories = ["All", "Laptop", "Workstation", "Studio Space"];

  const filteredInventory = INVENTORY_DEVICES.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.processor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || d.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleBookClick = (device: InventoryDevice) => {
    if (!user) {
      promptAuthWithIntent({
        type: "book_hardware",
        title: "Rent " + device.name,
        payload: {
          deviceId: device.id,
          deviceName: device.name,
          date: bookingDate,
          hours: durationHours,
        },
        targetTab: "rentals",
      });
      return;
    }
    setBookingDevice(device);
  };

  const handleConfirmReservation = () => {
    if (!user) {
      promptAuthWithIntent({
        type: "book_hardware",
        title: "Rent " + (bookingDevice?.name || "Equipment"),
        payload: {
          deviceId: bookingDevice?.id,
          deviceName: bookingDevice?.name,
          date: bookingDate,
          hours: durationHours,
        },
        targetTab: "rentals",
      });
      return;
    }

    const hours = parseInt(durationHours, 10) || 1;
    const totalCost = (bookingDevice?.hourlyRateNum || 0) * hours;
    Alert.alert(
      "Booking Reservation Sent",
      "Your reservation for " + bookingDevice?.name + " (" + hours + " hours - NGN " + totalCost.toLocaleString() + ") has been requested and held in Escrow. Check Dashboard Bookings to track confirmation."
    );
    setBookingDevice(null);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Banner */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Rent High-End Creative Hardware</Text>
        <Text style={styles.headerSubtitle}>
          Book high-power animation computers and recording booths for your projects.
        </Text>

        {/* Tab switcher styled like a kids game tab */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "inventory" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("inventory")}
          >
            <Laptop color={activeTab === "inventory" ? colors.kids.accent : colors.neutral.gray500} size={14} />
            <Text style={[styles.segmentText, activeTab === "inventory" && styles.segmentTextActive]}>
              Explore Equipment
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "bookings" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("bookings")}
          >
            <CalendarCheck color={activeTab === "bookings" ? colors.kids.accent : colors.neutral.gray500} size={14} />
            <Text style={[styles.segmentText, activeTab === "bookings" && styles.segmentTextActive]}>
              My Reservations
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Explore Inventory View */}
      {activeTab === "inventory" && (
        <View style={styles.tabBody}>
          <View style={styles.searchBox}>
            <Search color={colors.neutral.gray500} size={18} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search laptops, workstations, studios..."
              placeholderTextColor={colors.neutral.gray500}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Category Filter Horizontal Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catPill, selectedCategory === cat && styles.catPillActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.catPillText, selectedCategory === cat && styles.catPillTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Inventory Cards */}
          {filteredInventory.map((device) => (
            <View key={device.id} style={styles.deviceCard}>
              <View style={styles.deviceTopRow}>
                <View style={styles.categoryPill}>
                  <Text style={styles.categoryPillText}>{device.category}</Text>
                </View>
                <View style={styles.badgesRow}>
                  {device.isVerified && (
                    <View style={styles.verifiedBadge}>
                      <ShieldCheck color={colors.kids.primary} size={12} />
                      <Text style={styles.verifiedBadgeText}>Verified</Text>
                    </View>
                  )}
                </View>
              </View>

              <Text style={styles.deviceNameText}>{device.name}</Text>
              <Text style={styles.deviceDescText} numberOfLines={2}>
                {device.description}
              </Text>

              <View style={styles.specsGrid}>
                <View style={styles.specPill}>
                  <Cpu color={colors.kids.secondary} size={13} />
                  <Text style={styles.specPillText}>{device.processor}</Text>
                </View>
                <View style={styles.specPill}>
                  <Layers color={colors.kids.accent} size={13} />
                  <Text style={styles.specPillText}>{device.ram}</Text>
                </View>
                <View style={styles.specPill}>
                  <HardDrive color={colors.kids.orange} size={13} />
                  <Text style={styles.specPillText}>{device.storage}</Text>
                </View>
              </View>

              <View style={styles.locationRow}>
                <MapPin color={colors.neutral.gray500} size={13} />
                <Text style={styles.locationText}>{device.location}</Text>
              </View>

              <View style={styles.deviceFooter}>
                <View>
                  <Text style={styles.priceLabel}>Hourly Rate</Text>
                  <Text style={styles.priceValue}>{device.hourlyRate}</Text>
                </View>
                <TouchableOpacity
                  style={styles.bookButton}
                  onPress={() => handleBookClick(device)}
                >
                  <Text style={styles.bookButtonText}>Book Hardware</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Bookings View */}
      {activeTab === "bookings" && (
        <View style={styles.tabBody}>
          <View style={styles.bookingStatusCard}>
            <View style={styles.bookingStatusHeader}>
              <Text style={styles.bookingDeviceTitle}>Dell XPS 15 (RTX 4070)</Text>
              <View style={styles.escrowPill}>
                <Text style={styles.escrowPillText}>Escrow Held</Text>
              </View>
            </View>
            <Text style={styles.bookingTimeText}>
              Reserved: Tomorrow, 10:00 AM - 2:00 PM (4 Hours)
            </Text>
            <Text style={styles.bookingLocationText}>
              Location: Bravework Studio Hub (Desk 04)
            </Text>

            <View style={styles.bookingCardFooter}>
              <Text style={styles.bookingCostText}>Total: NGN 14,000</Text>
              <TouchableOpacity
                style={styles.releaseEscrowBtn}
                onPress={() =>
                  Alert.alert("Release Escrow", "Are you sure you want to release funds to the owner?")
                }
              >
                <Text style={styles.releaseEscrowBtnText}>Release Funds</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Booking Modal Sheet */}
      {bookingDevice && (
        <Modal visible animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Book {bookingDevice.name}</Text>
                <TouchableOpacity onPress={() => setBookingDevice(null)}>
                  <X color={colors.neutral.gray500} size={22} />
                </TouchableOpacity>
              </View>

              <View style={styles.rateBox}>
                <Text style={styles.rateBoxLabel}>Rate</Text>
                <Text style={styles.rateBoxVal}>{bookingDevice.hourlyRate}</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Rental Date (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.textInput}
                  value={bookingDate}
                  onChangeText={setBookingDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.neutral.gray500}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Duration (Hours)</Text>
                <TextInput
                  style={styles.textInput}
                  value={durationHours}
                  onChangeText={setDurationHours}
                  keyboardType="numeric"
                  placeholder="e.g. 3"
                  placeholderTextColor={colors.neutral.gray500}
                />
              </View>

              <View style={styles.escrowNotice}>
                <CreditCard color="#166534" size={16} />
                <Text style={styles.escrowNoticeText}>
                  Your payment is held safely in Bravework Escrow and only released when your session completes.
                </Text>
              </View>

              <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmReservation}>
                <Text style={styles.confirmBtnText}>Confirm & Reserve</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  header: {
    padding: 24,
    backgroundColor: colors.neutral.white,
    borderBottomWidth: 4,
    borderBottomColor: colors.kids.pinkLight,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 20,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: colors.neutral.gray100,
    borderRadius: 20,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 16,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray500,
  },
  segmentTextActive: {
    color: colors.kids.accent,
    fontWeight: "bold",
  },
  tabBody: {
    padding: 24,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    borderRadius: 20,
    paddingHorizontal: 16,
    marginBottom: 16,
    height: 48,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  categoryScroll: {
    marginBottom: 20,
  },
  catPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.neutral.white,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    marginRight: 8,
  },
  catPillActive: {
    backgroundColor: colors.kids.primary,
    borderColor: colors.kids.primary,
  },
  catPillText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    fontWeight: "bold",
  },
  catPillTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  deviceCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
  },
  deviceTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryPill: {
    backgroundColor: colors.kids.pinkLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: "900",
    color: colors.kids.accent,
  },
  badgesRow: {
    flexDirection: "row",
    gap: 6,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  verifiedBadgeText: {
    fontSize: 10,
    color: colors.kids.primary,
    fontWeight: "bold",
  },
  deviceNameText: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  deviceDescText: {
    fontSize: 12,
    color: colors.neutral.gray600,
    lineHeight: 16,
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
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  specPillText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "bold",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 16,
  },
  locationText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  deviceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 2,
    borderTopColor: colors.kids.pinkLight,
    paddingTop: 14,
  },
  priceLabel: {
    fontSize: 10,
    color: colors.neutral.gray500,
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "950",
    color: colors.kids.accent,
  },
  bookButton: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderBottomWidth: 3,
    borderBottomColor: "#15803d",
  },
  bookButtonText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
  bookingStatusCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
  },
  bookingStatusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  bookingDeviceTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  escrowPill: {
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  escrowPillText: {
    fontSize: 10,
    fontWeight: "900",
    color: colors.kids.accent,
  },
  bookingTimeText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    marginBottom: 4,
  },
  bookingLocationText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginBottom: 14,
  },
  bookingCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 2,
    borderTopColor: colors.kids.pinkLight,
    paddingTop: 12,
  },
  bookingCostText: {
    fontSize: 15,
    fontWeight: "950",
    color: colors.kids.accent,
  },
  releaseEscrowBtn: {
    backgroundColor: colors.kids.secondary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderBottomWidth: 3,
    borderBottomColor: "#1d4ed8",
  },
  releaseEscrowBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    borderWidth: 4,
    borderColor: colors.kids.pinkLight,
    borderBottomWidth: 0,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  rateBox: {
    backgroundColor: colors.kids.pinkLight,
    padding: 12,
    borderRadius: 16,
    marginBottom: 16,
  },
  rateBoxLabel: {
    fontSize: 10,
    color: colors.kids.accent,
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  rateBoxVal: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: colors.neutral.white,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.neutral.gray900,
  },
  escrowNotice: {
    flexDirection: "row",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    padding: 12,
    borderRadius: 16,
    gap: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  escrowNoticeText: {
    flex: 1,
    fontSize: 11,
    color: colors.neutral.gray700,
    lineHeight: 15,
  },
  confirmBtn: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: "center",
    borderBottomWidth: 4,
    borderBottomColor: "#15803d",
  },
  confirmBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 15,
  },
});
