import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  RefreshControl,
  ActivityIndicator,
  Image,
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
  Wifi,
  Battery,
  Plus,
  Minus,
  CheckCircle2,
  Clock,
} from "lucide-react-native";
import {
  KidsRentalDevice,
  KidsRentalCategory,
  KIDS_RENTAL_CATEGORIES,
  KIDS_FALLBACK_RENTALS,
  normalizeKidsRental,
  KOBO_PER_NAIRA,
} from "../../utils/rentalData";

type RentalsTab = "inventory" | "bookings";

export default function KidsRentalsScreen() {
  const { user, apiClient, promptAuthWithIntent, pendingAction, clearPendingAction } = useAuth();
  const [activeTab, setActiveTab] = useState<RentalsTab>("inventory");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<KidsRentalCategory>("All");

  // Dynamic Catalog State
  const [inventory, setInventory] = useState<KidsRentalDevice[]>(KIDS_FALLBACK_RENTALS);
  const [isLoadingInventory, setIsLoadingInventory] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // User Reservations State
  const [userBookings, setUserBookings] = useState<any[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState<boolean>(false);

  // Booking Modal State
  const [bookingDevice, setBookingDevice] = useState<KidsRentalDevice | null>(null);
  const [durationHours, setDurationHours] = useState<number>(2);
  const [bookingDate, setBookingDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [isSubmittingBooking, setIsSubmittingBooking] = useState<boolean>(false);

  // Fetch Public Rentals Inventory
  const fetchInventory = useCallback(async () => {
    setIsLoadingInventory(true);
    try {
      const data = await apiClient.getRentals();
      if (Array.isArray(data) && data.length > 0) {
        const normalized = data.map(normalizeKidsRental);
        setInventory(normalized);
      } else if (inventory.length === 0) {
        setInventory(KIDS_FALLBACK_RENTALS);
      }
    } catch (err: any) {
      console.warn("[KidsRentalsScreen] Could not fetch live rentals, using fallback:", err.message);
      if (inventory.length === 0) {
        setInventory(KIDS_FALLBACK_RENTALS);
      }
    } finally {
      setIsLoadingInventory(false);
    }
  }, [apiClient]);

  // Fetch User Bookings
  const fetchUserBookings = useCallback(async () => {
    if (!user) {
      setUserBookings([]);
      return;
    }
    setIsLoadingBookings(true);
    try {
      const bookings = await apiClient.getUserBookings("renter");
      setUserBookings(Array.isArray(bookings) ? bookings : []);
    } catch (err: any) {
      console.warn("[KidsRentalsScreen] Could not fetch user bookings:", err.message);
    } finally {
      setIsLoadingBookings(false);
    }
  }, [user, apiClient]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  useEffect(() => {
    if (user && activeTab === "bookings") {
      fetchUserBookings();
    }
  }, [user, activeTab, fetchUserBookings]);

  // Pull to refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    if (activeTab === "bookings") {
      await fetchUserBookings();
    } else {
      await fetchInventory();
    }
    setRefreshing(false);
  };

  // Resume pending hardware booking after parent login
  useEffect(() => {
    if (user && pendingAction?.type === "book_hardware") {
      const { deviceId, date, hours } = pendingAction.payload;
      if (date) setBookingDate(date);
      if (hours) setDurationHours(parseInt(hours, 10) || 2);
      const found = inventory.find((d) => d.id === deviceId);
      if (found) {
        setBookingDevice(found);
      }
      clearPendingAction();
      Alert.alert(
        "Welcome Back Parents",
        "Your reservation request for " + (found?.deviceName || "Equipment") + " has been restored. Review your booking details below."
      );
    }
  }, [user, pendingAction, inventory]);

  // Filtered devices
  const filteredInventory = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return inventory.filter((d) => {
      const matchesSearch =
        !query ||
        d.deviceName.toLowerCase().includes(query) ||
        d.processor.toLowerCase().includes(query) ||
        d.locationCity.toLowerCase().includes(query) ||
        d.description.toLowerCase().includes(query);
      const matchesCategory =
        selectedCategory === "All" || d.category === selectedCategory || d.deviceType === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [inventory, searchQuery, selectedCategory]);

  const handleBookClick = (device: KidsRentalDevice) => {
    if (!user) {
      promptAuthWithIntent({
        type: "book_hardware",
        title: "Rent " + device.deviceName,
        payload: {
          deviceId: device.id,
          deviceName: device.deviceName,
          date: bookingDate,
          hours: String(durationHours),
        },
        targetTab: "rentals",
      });
      return;
    }
    setBookingDevice(device);
  };

  const handleConfirmReservation = async () => {
    if (!user) {
      promptAuthWithIntent({
        type: "book_hardware",
        title: "Rent " + (bookingDevice?.deviceName || "Equipment"),
        payload: {
          deviceId: bookingDevice?.id,
          deviceName: bookingDevice?.deviceName,
          date: bookingDate,
          hours: String(durationHours),
        },
        targetTab: "rentals",
      });
      return;
    }

    if (!bookingDevice) return;

    setIsSubmittingBooking(true);
    try {
      const hours = Math.max(1, durationHours);
      const totalAmountKobo = bookingDevice.hourlyRateKobo * hours;
      const totalAmountNaira = Math.floor(totalAmountKobo / KOBO_PER_NAIRA);

      const startDate = new Date(bookingDate + "T10:00:00");
      const endDate = new Date(startDate.getTime() + hours * 60 * 60 * 1000);

      const response = await apiClient.bookRental({
        rentalId: bookingDevice.id,
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
        totalAmount: totalAmountKobo,
      });

      setBookingDevice(null);
      Alert.alert(
        "Booking Reservation Sent",
        "Your reservation for " +
          bookingDevice.deviceName +
          " (" +
          hours +
          " hours - NGN " +
          totalAmountNaira.toLocaleString() +
          ") has been requested (ID: #" +
          response.bookingId +
          "). Check My Reservations to track owner confirmation."
      );
      setActiveTab("bookings");
      fetchUserBookings();
    } catch (err: any) {
      Alert.alert("Booking Error", err.message || "Failed to submit booking reservation.");
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  return (
    <View style={styles.screenContainer}>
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
            activeOpacity={0.85}
          >
            <Laptop color={activeTab === "inventory" ? colors.kids.accent : colors.neutral.gray500} size={14} />
            <Text style={[styles.segmentText, activeTab === "inventory" && styles.segmentTextActive]}>
              Explore Equipment
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "bookings" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("bookings")}
            activeOpacity={0.85}
          >
            <CalendarCheck color={activeTab === "bookings" ? colors.kids.accent : colors.neutral.gray500} size={14} />
            <Text style={[styles.segmentText, activeTab === "bookings" && styles.segmentTextActive]}>
              My Reservations
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sticky Search & Filter Bar */}
      {activeTab === "inventory" && (
        <View style={styles.stickyFilterBar}>
          <View style={styles.searchBox}>
            <Search color={colors.neutral.gray500} size={18} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search laptops, workstations, studios..."
              placeholderTextColor={colors.neutral.gray500}
              value={searchQuery}
              onChangeText={setSearchQuery}
              clearButtonMode="while-editing"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <X color={colors.neutral.gray500} size={16} />
              </TouchableOpacity>
            )}
          </View>

          {/* Category Filter Horizontal Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {KIDS_RENTAL_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catPill, selectedCategory === cat && styles.catPillActive]}
                onPress={() => setSelectedCategory(cat)}
                activeOpacity={0.7}
              >
                <Text style={[styles.catPillText, selectedCategory === cat && styles.catPillTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Main Content Area */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.kids.primary]}
            tintColor={colors.kids.primary}
          />
        }
      >
        {/* Explore Inventory View */}
        {activeTab === "inventory" && (
          <View>
            {isLoadingInventory && !refreshing ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={colors.kids.primary} />
                <Text style={styles.loadingText}>Loading equipment...</Text>
              </View>
            ) : filteredInventory.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Laptop color={colors.neutral.gray500} size={48} />
                <Text style={styles.emptyTitle}>No Equipment Found</Text>
                <Text style={styles.emptySubtitle}>
                  Try clearing your search or picking another category filter.
                </Text>
                <TouchableOpacity
                  style={styles.resetBtn}
                  onPress={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                >
                  <Text style={styles.resetBtnText}>Reset Filters</Text>
                </TouchableOpacity>
              </View>
            ) : (
              filteredInventory.map((device) => (
                <View key={device.id} style={styles.deviceCard}>
                  {/* Card Image */}
                  <View style={styles.imageContainer}>
                    <Image source={{ uri: device.images[0] }} style={styles.deviceImage} resizeMode="cover" />
                    <View style={styles.imageOverlayCategory}>
                      <Text style={styles.imageOverlayCategoryText}>{device.category}</Text>
                    </View>
                  </View>

                  <View style={styles.cardContent}>
                    <View style={styles.deviceTopRow}>
                      <Text style={styles.deviceNameText}>{device.deviceName}</Text>
                      {device.ownerVerified && (
                        <View style={styles.verifiedBadge}>
                          <ShieldCheck color={colors.kids.primary} size={12} />
                          <Text style={styles.verifiedBadgeText}>Verified</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.deviceDescText} numberOfLines={2}>
                      {device.description}
                    </Text>

                    <View style={styles.specsGrid}>
                      {device.processor ? (
                        <View style={styles.specPill}>
                          <Cpu color={colors.kids.secondary} size={13} />
                          <Text style={styles.specPillText}>{device.processor}</Text>
                        </View>
                      ) : null}
                      {device.ram ? (
                        <View style={styles.specPill}>
                          <Layers color={colors.kids.accent} size={13} />
                          <Text style={styles.specPillText}>{device.ram}</Text>
                        </View>
                      ) : null}
                      {device.storage ? (
                        <View style={styles.specPill}>
                          <HardDrive color={colors.kids.orange} size={13} />
                          <Text style={styles.specPillText}>{device.storage}</Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.locationRow}>
                      <MapPin color={colors.neutral.gray500} size={13} />
                      <Text style={styles.locationText}>{device.locationCity}, {device.locationAddress}</Text>
                    </View>

                    <View style={styles.deviceFooter}>
                      <View>
                        <Text style={styles.priceLabel}>Hourly Rate</Text>
                        <Text style={styles.priceValue}>{device.hourlyRateFormatted}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.bookButton}
                        onPress={() => handleBookClick(device)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.bookButtonText}>Book Hardware</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* Bookings View */}
        {activeTab === "bookings" && (
          <View>
            {!user ? (
              <View style={styles.authRequiredCard}>
                <CalendarCheck color={colors.neutral.gray500} size={40} />
                <Text style={styles.authRequiredTitle}>Parents Sign In Required</Text>
                <Text style={styles.authRequiredSubtitle}>
                  Please sign in to view active reservations and manage bookings.
                </Text>
                <TouchableOpacity
                  style={styles.loginBtn}
                  onPress={() =>
                    promptAuthWithIntent({
                      type: "view_reservations",
                      title: "View Reservations",
                      payload: {},
                      targetTab: "rentals",
                    })
                  }
                >
                  <Text style={styles.loginBtnText}>Parents Sign In</Text>
                </TouchableOpacity>
              </View>
            ) : isLoadingBookings && !refreshing ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={colors.kids.primary} />
                <Text style={styles.loadingText}>Loading reservations...</Text>
              </View>
            ) : userBookings.length === 0 ? (
              <View style={styles.emptyContainer}>
                <CalendarCheck color={colors.neutral.gray500} size={48} />
                <Text style={styles.emptyTitle}>No Active Reservations</Text>
                <Text style={styles.emptySubtitle}>
                  You do not have any active reservations. Browse equipment to book.
                </Text>
                <TouchableOpacity
                  style={styles.resetBtn}
                  onPress={() => setActiveTab("inventory")}
                >
                  <Text style={styles.resetBtnText}>Browse Equipment</Text>
                </TouchableOpacity>
              </View>
            ) : (
              userBookings.map((booking) => (
                <View key={booking.id} style={styles.bookingStatusCard}>
                  <View style={styles.bookingStatusHeader}>
                    <Text style={styles.bookingDeviceTitle}>{booking.deviceName}</Text>
                    <View style={styles.escrowPill}>
                      <Text style={styles.escrowPillText}>{booking.status || "Pending"}</Text>
                    </View>
                  </View>

                  <View style={styles.bookingScheduleRow}>
                    <Clock color={colors.neutral.gray500} size={14} />
                    <Text style={styles.bookingTimeText}>
                      Schedule: {booking.startTime ? new Date(booking.startTime).toLocaleDateString() : "Upcoming"}
                    </Text>
                  </View>

                  <View style={styles.bookingCardFooter}>
                    <Text style={styles.bookingCostText}>Total: NGN {Math.floor((booking.amount || 0) / KOBO_PER_NAIRA).toLocaleString()}</Text>
                    {booking.status === "accepted" && (
                      <TouchableOpacity
                        style={styles.releaseEscrowBtn}
                        onPress={() =>
                          Alert.alert("Release Escrow", "Are you sure you want to release funds to the owner?")
                        }
                      >
                        <Text style={styles.releaseEscrowBtnText}>Release Funds</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Booking Modal Sheet */}
      {bookingDevice && (
        <Modal visible animationType="slide" transparent onRequestClose={() => setBookingDevice(null)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Book {bookingDevice.deviceName}</Text>
                <TouchableOpacity onPress={() => setBookingDevice(null)}>
                  <X color={colors.neutral.gray500} size={22} />
                </TouchableOpacity>
              </View>

              <View style={styles.rateBox}>
                <Text style={styles.rateBoxLabel}>Rate</Text>
                <Text style={styles.rateBoxVal}>{bookingDevice.hourlyRateFormatted}</Text>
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
                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    style={styles.stepperBtn}
                    onPress={() => setDurationHours((h) => Math.max(1, h - 1))}
                  >
                    <Minus color={colors.neutral.gray700} size={16} />
                  </TouchableOpacity>
                  <Text style={styles.stepperValText}>{durationHours} Hours</Text>
                  <TouchableOpacity
                    style={styles.stepperBtn}
                    onPress={() => setDurationHours((h) => h + 1)}
                  >
                    <Plus color={colors.neutral.gray700} size={16} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.escrowNotice}>
                <CreditCard color="#166534" size={16} />
                <Text style={styles.escrowNoticeText}>
                  Your payment is held safely in Bravework Escrow and only released when your session completes.
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.confirmBtn, isSubmittingBooking && styles.confirmBtnDisabled]}
                onPress={handleConfirmReservation}
                disabled={isSubmittingBooking}
              >
                {isSubmittingBooking ? (
                  <ActivityIndicator size="small" color={colors.neutral.white} />
                ) : (
                  <Text style={styles.confirmBtnText}>
                    Confirm & Reserve (NGN {((bookingDevice.hourlyRateNaira || 0) * durationHours).toLocaleString()})
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.kids.bg,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: colors.neutral.white,
    borderBottomWidth: 3,
    borderBottomColor: colors.kids.pinkLight,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    lineHeight: 16,
    marginBottom: 14,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: colors.neutral.gray100,
    borderRadius: 16,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 14,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray500,
  },
  segmentTextActive: {
    color: colors.kids.accent,
    fontWeight: "bold",
  },
  stickyFilterBar: {
    backgroundColor: colors.neutral.white,
    paddingTop: 10,
    paddingBottom: 6,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: colors.kids.pinkLight,
    zIndex: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    borderRadius: 16,
    paddingHorizontal: 12,
    marginBottom: 8,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: colors.neutral.gray900,
  },
  categoryScroll: {
    paddingBottom: 4,
    gap: 6,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    marginRight: 6,
  },
  catPillActive: {
    backgroundColor: colors.kids.primary,
    borderColor: colors.kids.primary,
  },
  catPillText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "bold",
  },
  catPillTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  deviceCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    overflow: "hidden",
  },
  imageContainer: {
    height: 130,
    width: "100%",
    backgroundColor: colors.neutral.gray100,
    position: "relative",
  },
  deviceImage: {
    width: "100%",
    height: "100%",
  },
  imageOverlayCategory: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: colors.kids.pinkLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  imageOverlayCategoryText: {
    fontSize: 10,
    fontWeight: "900",
    color: colors.kids.accent,
  },
  cardContent: {
    padding: 14,
  },
  deviceTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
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
    flex: 1,
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  deviceDescText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    lineHeight: 15,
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
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.kids.pinkLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  specPillText: {
    fontSize: 10,
    color: colors.neutral.gray700,
    fontWeight: "bold",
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
    borderTopColor: colors.kids.pinkLight,
    paddingTop: 10,
  },
  priceLabel: {
    fontSize: 9,
    color: colors.neutral.gray500,
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  priceValue: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.kids.accent,
  },
  bookButton: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderBottomWidth: 2,
    borderBottomColor: "#15803d",
  },
  bookButtonText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 11,
  },
  loadingBox: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 8,
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  emptyContainer: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 11,
    color: colors.neutral.gray500,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 14,
  },
  resetBtn: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  resetBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 11,
  },
  authRequiredCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
  },
  authRequiredTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginTop: 8,
  },
  authRequiredSubtitle: {
    fontSize: 11,
    color: colors.neutral.gray500,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 14,
  },
  loginBtn: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  loginBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 12,
  },
  bookingStatusCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
  },
  bookingStatusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  bookingDeviceTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  escrowPill: {
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  escrowPillText: {
    fontSize: 10,
    fontWeight: "900",
    color: colors.kids.accent,
  },
  bookingScheduleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  bookingTimeText: {
    fontSize: 11,
    color: colors.neutral.gray700,
  },
  bookingCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.kids.pinkLight,
    paddingTop: 10,
  },
  bookingCostText: {
    fontSize: 14,
    fontWeight: "900",
    color: colors.kids.accent,
  },
  releaseEscrowBtn: {
    backgroundColor: colors.kids.secondary,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  releaseEscrowBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 11,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    borderWidth: 3,
    borderColor: colors.kids.pinkLight,
    borderBottomWidth: 0,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  rateBox: {
    backgroundColor: colors.kids.pinkLight,
    padding: 10,
    borderRadius: 14,
    marginBottom: 12,
  },
  rateBoxLabel: {
    fontSize: 9,
    color: colors.kids.accent,
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  rateBoxVal: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "900",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.kids.pinkLight,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stepperBtn: {
    width: 28,
    height: 28,
    backgroundColor: colors.kids.pinkLight,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValText: {
    fontSize: 13,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  escrowNotice: {
    flexDirection: "row",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.kids.pinkLight,
    padding: 10,
    borderRadius: 12,
    gap: 8,
    alignItems: "center",
    marginBottom: 14,
  },
  escrowNoticeText: {
    flex: 1,
    fontSize: 10,
    color: colors.neutral.gray700,
    lineHeight: 14,
  },
  confirmBtn: {
    backgroundColor: colors.kids.primary,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "#15803d",
    marginBottom: 10,
  },
  confirmBtnDisabled: {
    opacity: 0.6,
  },
  confirmBtnText: {
    color: colors.neutral.white,
    fontWeight: "900",
    fontSize: 13,
  },
});
