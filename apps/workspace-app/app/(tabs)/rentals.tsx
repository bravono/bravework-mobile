import React, { useState } from "react";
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
  Clock,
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
    hourlyRate: "₦3,500/hr",
    hourlyRateNum: 3500,
    processor: "Intel Core i7-13700H",
    ram: "32GB DDR5",
    storage: "1TB NVMe SSD",
    gpu: "NVIDIA RTX 4070 8GB",
    location: "Bravework Studio Hub (Desk 04)",
    isVerified: true,
    isPartner: true,
    available: true,
    description: "Pre-installed with Blender 4.2, Unreal Engine 5.4, Adobe Creative Cloud, and DaVinci Resolve.",
  },
  {
    id: "dev-2",
    name: "Custom Threadripper Pro Render Station",
    category: "Workstation",
    hourlyRate: "₦6,000/hr",
    hourlyRateNum: 6000,
    processor: "AMD Threadripper 5975WX",
    ram: "128GB ECC RAM",
    storage: "4TB NVMe Raid",
    gpu: "Dual RTX 4090 24GB",
    location: "Studio Render Suite 01",
    isVerified: true,
    isPartner: false,
    available: true,
    description: "Ultra heavy render node for complex Houdini fluid dynamics, Unreal baking, and 8K video exports.",
  },
  {
    id: "dev-3",
    name: "Acoustic Audio & Motion Capture Studio",
    category: "Studio Space",
    hourlyRate: "₦12,500/hr",
    hourlyRateNum: 12500,
    processor: "M2 Max Mac Studio",
    ram: "64GB RAM",
    storage: "2TB SSD",
    location: "Bravework Hub - Studio A",
    isVerified: true,
    isPartner: true,
    available: true,
    description: "Treated sound isolation booth with Shure SM7B mics, 4K cameras, and green screen backdrop.",
  },
];

export default function RentalsScreen() {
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

  // Resume pending hardware booking after login
  React.useEffect(() => {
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
        "Welcome Back!",
        `Your reservation request for "${found?.name || "Equipment"}" has been restored. Tap Confirm below to place your booking.`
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
        title: `Rent ${device.name}`,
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
        title: `Rent ${bookingDevice?.name || "Equipment"}`,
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
      `Your reservation for ${bookingDevice?.name} (${hours} hrs - ₦${totalCost.toLocaleString()}) has been requested and held in Escrow. Check your Dashboard Bookings tab to track owner confirmation.`
    );
    setBookingDevice(null);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Rentals Header */}
      <View style={styles.header}>
        <View style={styles.headerBadge}>
          <Laptop color="#86efac" size={14} />
          <Text style={styles.headerBadgeText}>Hardware & Space Rentals</Text>
        </View>
        <Text style={styles.headerTitle}>Rent High-End Creative Hardware</Text>
        <Text style={styles.headerSubtitle}>
          Book GPU laptops, render workstations, and studio booths with Escrow protection.
        </Text>

        {/* 2-Way Segment Switcher */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "inventory" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("inventory")}
          >
            <Laptop color={activeTab === "inventory" ? colors.secondary.DEFAULT : colors.neutral.gray200} size={14} />
            <Text style={[styles.segmentText, activeTab === "inventory" && styles.segmentTextActive]}>
              Explore Inventory
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "bookings" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("bookings")}
          >
            <CalendarCheck color={activeTab === "bookings" ? colors.secondary.DEFAULT : colors.neutral.gray200} size={14} />
            <Text style={[styles.segmentText, activeTab === "bookings" && styles.segmentTextActive]}>
              My Reservations
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 1. INVENTORY TAB */}
      {activeTab === "inventory" && (
        <View style={styles.tabBody}>
          {/* Search box */}
          <View style={styles.searchBox}>
            <Search color={colors.neutral.gray500} size={18} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search RTX 4090, Laptops, Mac Studio..."
              placeholderTextColor={colors.neutral.gray500}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Category Filter Pills */}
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
                      <ShieldCheck color={colors.primary.DEFAULT} size={12} />
                      <Text style={styles.verifiedBadgeText}>Verified</Text>
                    </View>
                  )}
                  {device.isPartner && (
                    <View style={styles.partnerBadge}>
                      <Text style={styles.partnerBadgeText}>Partner</Text>
                    </View>
                  )}
                </View>
              </View>

              <Text style={styles.deviceNameText}>{device.name}</Text>
              <Text style={styles.deviceDescText} numberOfLines={2}>{device.description}</Text>

              {/* Specs Pills */}
              <View style={styles.specsGrid}>
                <View style={styles.specPill}>
                  <Cpu color="#2563eb" size={13} />
                  <Text style={styles.specPillText}>{device.processor}</Text>
                </View>
                <View style={styles.specPill}>
                  <Layers color="#7c3aed" size={13} />
                  <Text style={styles.specPillText}>{device.ram}</Text>
                </View>
                <View style={styles.specPill}>
                  <HardDrive color="#d97706" size={13} />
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

      {/* 2. BOOKINGS TAB */}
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
              Reserved: Tomorrow • 10:00 AM - 2:00 PM (4 Hours)
            </Text>
            <Text style={styles.bookingLocationText}>
              Location: Bravework Studio Hub (Desk 04)
            </Text>

            <View style={styles.bookingCardFooter}>
              <Text style={styles.bookingCostText}>Total: ₦14,000</Text>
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

      {/* Booking Sheet Modal */}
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
                <CreditCard color="#15803d" size={16} />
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
    backgroundColor: colors.neutral.gray50,
  },
  header: {
    padding: 20,
    backgroundColor: colors.secondary.DEFAULT,
    paddingTop: 24,
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  headerBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#86efac",
    textTransform: "uppercase",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray200,
    lineHeight: 18,
    marginBottom: 16,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 12,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: colors.neutral.white,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.white,
  },
  segmentTextActive: {
    color: colors.secondary.DEFAULT,
    fontWeight: "bold",
  },
  tabBody: {
    padding: 16,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  categoryScroll: {
    marginBottom: 14,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.neutral.gray100,
    marginRight: 8,
  },
  catPillActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  catPillText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  catPillTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  deviceCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  deviceTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryPill: {
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  badgesRow: {
    flexDirection: "row",
    gap: 6,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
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
  },
  partnerBadgeText: {
    fontSize: 10,
    color: "#2563eb",
    fontWeight: "bold",
  },
  deviceNameText: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 4,
  },
  deviceDescText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 16,
    marginBottom: 10,
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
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
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  deviceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
  },
  priceLabel: {
    fontSize: 10,
    color: colors.neutral.gray500,
    textTransform: "uppercase",
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  bookButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  bookButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  bookingStatusCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  bookingStatusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  bookingDeviceTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  escrowPill: {
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  escrowPillText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#15803d",
  },
  bookingTimeText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    marginBottom: 4,
  },
  bookingLocationText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginBottom: 12,
  },
  bookingCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
  },
  bookingCostText: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  releaseEscrowBtn: {
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  releaseEscrowBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  rateBox: {
    backgroundColor: colors.neutral.gray50,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
  },
  rateBoxLabel: {
    fontSize: 10,
    color: colors.neutral.gray500,
    textTransform: "uppercase",
  },
  rateBoxVal: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  escrowNotice: {
    flexDirection: "row",
    backgroundColor: "#f0fdf4",
    padding: 10,
    borderRadius: 10,
    gap: 8,
    alignItems: "center",
    marginBottom: 16,
  },
  escrowNoticeText: {
    flex: 1,
    fontSize: 11,
    color: "#166534",
  },
  confirmBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
});
