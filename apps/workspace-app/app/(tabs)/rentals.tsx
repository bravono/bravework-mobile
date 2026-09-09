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
import UserStatusBar from "../../components/common/UserStatusBar";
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
  Wifi,
  Battery,
  Zap,
  Building,
  RotateCcw,
  AlertCircle,
  ChevronRight,
  Plus,
  Minus,
  CheckCircle2,
} from "lucide-react-native";
import {
  RentalDevice,
  RentalCategory,
  RENTAL_CATEGORIES,
  FALLBACK_RENTAL_CATALOG,
  normalizeBackendRental,
  filterRentals,
  calculateRentalCost,
  calculateBookingInterval,
} from "../../utils/rentalData";
import { formatNaira, formatDateTime, getStatusStyle, getStatusLabel } from "../../utils/formatters";
import { Booking } from "../../types/dashboard";
import OfflineBanner from "../../components/common/OfflineBanner";
import { offlineStorage, CACHE_KEYS } from "../../utils/offlineStorage";
import HandoverModal from "../../components/dashboard/modals/HandoverModal";

type RentalsTab = "inventory" | "hubs" | "bookings";

export default function RentalsScreen() {
  const { user, apiClient, promptAuthWithIntent, pendingAction, clearPendingAction } = useAuth();

  // Navigation segment
  const [activeTab, setActiveTab] = useState<RentalsTab>("inventory");

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<RentalCategory>("All");

  // Dynamic Catalog State
  const [inventory, setInventory] = useState<RentalDevice[]>(FALLBACK_RENTAL_CATALOG);
  const [isLoadingInventory, setIsLoadingInventory] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // User Reservations State
  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState<boolean>(false);

  // Student Discount State
  const [hasStudentDiscount, setHasStudentDiscount] = useState<boolean>(false);

  // Booking Modal State
  const [bookingDevice, setBookingDevice] = useState<RentalDevice | null>(null);
  const [durationHours, setDurationHours] = useState<number>(2);
  const [bookingDate, setBookingDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [bookingTime, setBookingTime] = useState<string>("10:00");
  const [isSubmittingBooking, setIsSubmittingBooking] = useState<boolean>(false);

  // Handover Inspection Modal State
  const [isHandoverModalOpen, setIsHandoverModalOpen] = useState<boolean>(false);
  const [selectedBookingForHandover, setSelectedBookingForHandover] = useState<Booking | null>(null);
  const [handoverMode, setHandoverMode] = useState<"pickup" | "return">("pickup");

  // Check student discount on mount / user change
  useEffect(() => {
    if (user) {
      const discountExpiry = (user as any).hardwareDiscountExpiry;
      if (discountExpiry && new Date(discountExpiry) > new Date()) {
        setHasStudentDiscount(true);
      } else {
        setHasStudentDiscount(false);
      }
    } else {
      setHasStudentDiscount(false);
    }
  }, [user]);

  const [isOffline, setIsOffline] = useState(false);

  // Fetch Public Rentals Inventory
  const fetchInventory = useCallback(async () => {
    setIsLoadingInventory(true);
    try {
      const data = await apiClient.getRentals();
      if (Array.isArray(data) && data.length > 0) {
        offlineStorage.setCachedData(CACHE_KEYS.RENTALS_CATALOG, data);
        const normalized = data.map(normalizeBackendRental);
        setInventory(normalized);
        setIsOffline(false);
      } else if (inventory.length === 0) {
        setInventory(FALLBACK_RENTAL_CATALOG);
      }
    } catch (err: any) {
      console.warn("[RentalsScreen] Could not fetch live rentals, checking cache:", err.message);
      const cached = offlineStorage.getCachedData<any[]>(CACHE_KEYS.RENTALS_CATALOG, true);
      if (cached && Array.isArray(cached) && cached.length > 0) {
        const normalized = cached.map(normalizeBackendRental);
        setInventory(normalized);
        setIsOffline(true);
      } else if (inventory.length === 0) {
        setInventory(FALLBACK_RENTAL_CATALOG);
      }
    } finally {
      setIsLoadingInventory(false);
    }
  }, [apiClient, inventory.length]);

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
      console.warn("[RentalsScreen] Could not fetch user bookings:", err.message);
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

  // Resume pending hardware booking after login
  useEffect(() => {
    if (user && pendingAction?.type === "book_hardware") {
      const { deviceId, date, hours, time } = pendingAction.payload;
      if (date) setBookingDate(date);
      if (hours) setDurationHours(parseInt(hours, 10) || 2);
      if (time) setBookingTime(time);

      const found = inventory.find((d) => d.id === deviceId);
      if (found) {
        setBookingDevice(found);
      }
      clearPendingAction();
      Alert.alert(
        "Welcome Back",
        `Your reservation request for "${found?.deviceName || "Hardware"}" has been restored. Review your booking details below.`
      );
    }
  }, [user, pendingAction, inventory]);

  // Filtered devices based on active tab, search, and category
  const filteredDevices = useMemo(() => {
    const isHubTab = activeTab === "hubs";
    return filterRentals(inventory, {
      query: searchQuery,
      category: selectedCategory,
      rentalType: isHubTab ? "hub" : "all",
      partnerOnly: isHubTab,
    });
  }, [inventory, searchQuery, selectedCategory, activeTab]);

  // Live Price Calculation for active booking device
  const activeCostCalc = useMemo(() => {
    if (!bookingDevice) return null;
    return calculateRentalCost(bookingDevice.hourlyRateKobo, durationHours, hasStudentDiscount);
  }, [bookingDevice, durationHours, hasStudentDiscount]);

  // Handle Book Click
  const handleBookClick = (device: RentalDevice) => {
    if (!user) {
      promptAuthWithIntent({
        type: "book_hardware",
        title: `Rent ${device.deviceName}`,
        payload: {
          deviceId: device.id,
          deviceName: device.deviceName,
          date: bookingDate,
          hours: String(durationHours),
          time: bookingTime,
        },
        targetTab: "rentals",
      });
      return;
    }
    setBookingDevice(device);
  };

  // Submit Booking to Backend
  const handleConfirmReservation = async () => {
    if (!user) {
      promptAuthWithIntent({
        type: "book_hardware",
        title: `Rent ${bookingDevice?.deviceName || "Equipment"}`,
        payload: {
          deviceId: bookingDevice?.id,
          deviceName: bookingDevice?.deviceName,
          date: bookingDate,
          hours: String(durationHours),
          time: bookingTime,
        },
        targetTab: "rentals",
      });
      return;
    }

    if (!bookingDevice) return;

    setIsSubmittingBooking(true);
    try {
      const interval = calculateBookingInterval(bookingDate, bookingTime, durationHours);
      const cost = calculateRentalCost(bookingDevice.hourlyRateKobo, durationHours, hasStudentDiscount);

      const response = await apiClient.bookRental({
        rentalId: bookingDevice.id,
        startTime: interval.startTime,
        endTime: interval.endTime,
        totalAmount: cost.totalKobo,
      });

      setBookingDevice(null);
      Alert.alert(
        "Reservation Request Placed",
        `Your reservation for ${bookingDevice.deviceName} (${durationHours} hrs - ${cost.formattedTotal}) has been created (ID: #${response.bookingId}). Escrow holds apply upon owner acceptance. You can track this in My Reservations.`,
        [
          {
            text: "View My Reservations",
            onPress: () => {
              setActiveTab("bookings");
              fetchUserBookings();
            },
          },
          { text: "OK", style: "cancel" },
        ]
      );
    } catch (err: any) {
      Alert.alert("Booking Error", err.message || "Failed to submit booking reservation.");
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  // Escrow Release Handler
  const handleReleaseFunds = (bookingId: number) => {
    Alert.alert(
      "Release Escrow Funds",
      "Are you sure you want to release the escrow payment to the hardware owner? Only proceed if your session was completed successfully.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Release Funds",
          onPress: async () => {
            try {
              await apiClient.releaseBookingFunds(bookingId);
              Alert.alert("Funds Released", "Escrow funds have been credited to the hardware owner.");
              fetchUserBookings();
            } catch (err: any) {
              Alert.alert("Error", err.message || "Failed to release funds.");
            }
          },
        },
      ]
    );
  };

  // Dispute Booking Handler
  const handleDispute = (booking: Booking) => {
    Alert.prompt
      ? Alert.prompt(
          "Dispute Booking",
          "Please state the issue experienced during your rental session:",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Submit Dispute",
              onPress: async (reason?: string) => {
                if (!reason) return;
                try {
                  await apiClient.disputeBooking(booking.id, reason);
                  Alert.alert("Dispute Logged", "Our team will review your dispute and reach out.");
                  fetchUserBookings();
                } catch (err: any) {
                  Alert.alert("Error", err.message || "Failed to log dispute.");
                }
              },
            },
          ],
          "plain-text"
        )
      : Alert.alert(
          "Dispute Booking",
          "To dispute this booking, please contact support with Booking ID #" + booking.id
        );
  };

  const handleOpenHandover = (booking: Booking, mode: "pickup" | "return") => {
    setSelectedBookingForHandover(booking);
    setHandoverMode(mode);
    setIsHandoverModalOpen(true);
  };

  const handleConfirmHandover = async (bookingId: number, mode: "pickup" | "return", notes: string) => {
    await apiClient.confirmBookingHandover(bookingId, { mode, notes });
    Alert.alert(
      mode === "pickup" ? "Equipment Picked Up" : "Equipment Returned",
      mode === "pickup"
        ? "Handover checklist confirmed. Rental is now officially active."
        : "Return inspection logged. Security deposit release process initiated."
    );
    fetchUserBookings();
  };

  return (
    <View style={styles.screenContainer}>
      <UserStatusBar user={user} />
      <OfflineBanner isOffline={isOffline} onRetry={fetchInventory} />
      {/* Header Banner */}
      <View style={styles.header}>
        <View style={styles.headerBadge}>
          <Laptop color="#86efac" size={14} />
          <Text style={styles.headerBadgeText}>Hardware & Space Rentals</Text>
        </View>
        <Text style={styles.headerTitle}>Rent High-End Creative Hardware</Text>
        <Text style={styles.headerSubtitle}>
          Book GPU laptops, render workstations, and studio booths with Escrow protection. Starting at NGN 500/hr.
        </Text>

        {/* 3-Way Segment Switcher */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "inventory" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("inventory")}
            activeOpacity={0.8}
          >
            <Laptop
              color={activeTab === "inventory" ? colors.secondary.DEFAULT : colors.neutral.gray200}
              size={14}
            />
            <Text style={[styles.segmentText, activeTab === "inventory" && styles.segmentTextActive]}>
              Explore Inventory
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "hubs" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("hubs")}
            activeOpacity={0.8}
          >
            <Building
              color={activeTab === "hubs" ? colors.secondary.DEFAULT : colors.neutral.gray200}
              size={14}
            />
            <Text style={[styles.segmentText, activeTab === "hubs" && styles.segmentTextActive]}>
              Partner Hubs
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === "bookings" && styles.segmentBtnActive]}
            onPress={() => setActiveTab("bookings")}
            activeOpacity={0.8}
          >
            <CalendarCheck
              color={activeTab === "bookings" ? colors.secondary.DEFAULT : colors.neutral.gray200}
              size={14}
            />
            <Text style={[styles.segmentText, activeTab === "bookings" && styles.segmentTextActive]}>
              My Reservations
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sticky Search & Filter Bar for Inventory and Hubs */}
      {(activeTab === "inventory" || activeTab === "hubs") && (
        <View style={styles.stickyFilterBar}>
          {/* Search Box */}
          <View style={styles.searchBox}>
            <Search color={colors.neutral.gray500} size={18} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search RTX 4090, Laptops, Mac Studio, City..."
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

          {/* Category Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {RENTAL_CATEGORIES.map((cat) => (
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
            colors={[colors.primary.DEFAULT]}
            tintColor={colors.primary.DEFAULT}
          />
        }
      >
        {/* TAB 1: INVENTORY & TAB 2: PARTNER HUBS */}
        {(activeTab === "inventory" || activeTab === "hubs") && (
          <View>
            {/* Student Discount Banner */}
            {hasStudentDiscount && (
              <View style={styles.discountBanner}>
                <Zap color="#15803d" size={16} />
                <Text style={styles.discountBannerText}>
                  Bravework Academy 10% Hardware Discount Active on all bookings.
                </Text>
              </View>
            )}

            {/* Partner Hub Notice Banner for Hubs tab */}
            {activeTab === "hubs" && (
              <View style={styles.hubInfoBanner}>
                <ShieldCheck color="#2563eb" size={18} />
                <View style={styles.hubInfoTextCol}>
                  <Text style={styles.hubInfoTitle}>Official Bravework Partner Hubs</Text>
                  <Text style={styles.hubInfoSubtitle}>
                    Verified on-premise spaces with guaranteed 24/7 backup power, fiber internet, and on-site mentorship.
                  </Text>
                </View>
              </View>
            )}

            {/* Device Listing Cards */}
            {isLoadingInventory && !refreshing ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
                <Text style={styles.loadingText}>Loading hardware catalog...</Text>
              </View>
            ) : filteredDevices.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Laptop color={colors.neutral.gray500} size={48} />
                <Text style={styles.emptyTitle}>No Equipment Found</Text>
                <Text style={styles.emptySubtitle}>
                  No devices matched your search or category filter. Try clearing filters or searching for another city.
                </Text>
                <TouchableOpacity
                  style={styles.resetFiltersBtn}
                  onPress={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                >
                  <Text style={styles.resetFiltersBtnText}>Reset Filters</Text>
                </TouchableOpacity>
              </View>
            ) : (
              filteredDevices.map((device) => {
                const isHub = device.rentalType === "hub" || device.isPartner;
                return (
                  <View key={device.id} style={styles.deviceCard}>
                    {/* Device Image Thumbnail */}
                    <View style={styles.imageContainer}>
                      <Image
                        source={{ uri: device.images[0] }}
                        style={styles.deviceImage}
                        resizeMode="cover"
                      />
                      <View style={styles.imageOverlayCategory}>
                        <Text style={styles.imageOverlayCategoryText}>{device.category}</Text>
                      </View>
                      {device.ownerVerified && (
                        <View style={styles.imageOverlayVerified}>
                          <ShieldCheck color={colors.primary.DEFAULT} size={12} />
                          <Text style={styles.imageOverlayVerifiedText}>Verified</Text>
                        </View>
                      )}
                    </View>

                    {/* Content Section */}
                    <View style={styles.cardContent}>
                      <View style={styles.deviceTopRow}>
                        <Text style={styles.deviceNameText}>{device.deviceName}</Text>
                        {isHub && (
                          <View style={styles.partnerBadge}>
                            <Text style={styles.partnerBadgeText}>Partner Hub</Text>
                          </View>
                        )}
                      </View>

                      <Text style={styles.deviceDescText} numberOfLines={2}>
                        {device.description}
                      </Text>

                      {/* Specs Grid */}
                      <View style={styles.specsGrid}>
                        {device.processor ? (
                          <View style={styles.specPill}>
                            <Cpu color="#2563eb" size={13} />
                            <Text style={styles.specPillText} numberOfLines={1}>
                              {device.processor}
                            </Text>
                          </View>
                        ) : null}

                        {device.ram ? (
                          <View style={styles.specPill}>
                            <Layers color="#7c3aed" size={13} />
                            <Text style={styles.specPillText}>{device.ram}</Text>
                          </View>
                        ) : null}

                        {device.storage ? (
                          <View style={styles.specPill}>
                            <HardDrive color="#d97706" size={13} />
                            <Text style={styles.specPillText}>{device.storage}</Text>
                          </View>
                        ) : null}
                      </View>

                      {/* Location & Amenities */}
                      <View style={styles.locationRow}>
                        <MapPin color={colors.neutral.gray500} size={14} />
                        <Text style={styles.locationText} numberOfLines={1}>
                          {device.locationCity}, {device.locationAddress}
                        </Text>
                      </View>

                      <View style={styles.amenitiesRow}>
                        {device.hasInternet && (
                          <View style={styles.amenityTag}>
                            <Wifi color="#2563eb" size={12} />
                            <Text style={styles.amenityTagText}>Fast WiFi</Text>
                          </View>
                        )}
                        {device.hasBackupPower && (
                          <View style={styles.amenityTag}>
                            <Battery color="#16a34a" size={12} />
                            <Text style={styles.amenityTagText}>24/7 Power</Text>
                          </View>
                        )}
                        {isHub && (
                          <View style={styles.amenityTag}>
                            <Zap color="#d97706" size={12} />
                            <Text style={styles.amenityTagText}>Mentorship</Text>
                          </View>
                        )}
                      </View>

                      {/* Pricing and Book Button */}
                      <View style={styles.deviceFooter}>
                        <View>
                          <Text style={styles.priceLabel}>Hourly Rate</Text>
                          <Text style={styles.priceValue}>{device.hourlyRateFormatted}</Text>
                          {hasStudentDiscount && (
                            <Text style={styles.discountPriceNote}>
                              NGN {Math.floor(device.hourlyRateNaira * 0.9).toLocaleString()}/hr (Student)
                            </Text>
                          )}
                        </View>
                        <TouchableOpacity
                          style={styles.bookButton}
                          onPress={() => handleBookClick(device)}
                          activeOpacity={0.85}
                        >
                          <Text style={styles.bookButtonText}>Book Hardware</Text>
                          <ChevronRight color={colors.neutral.white} size={14} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* TAB 3: MY RESERVATIONS */}
        {activeTab === "bookings" && (
          <View>
            {!user ? (
              <View style={styles.authRequiredCard}>
                <CalendarCheck color={colors.neutral.gray500} size={40} />
                <Text style={styles.authRequiredTitle}>Sign in to View Reservations</Text>
                <Text style={styles.authRequiredSubtitle}>
                  Track your booked hardware sessions, release escrow payments, or reschedule reservations.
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
                  <Text style={styles.loginBtnText}>Log In / Sign Up</Text>
                </TouchableOpacity>
              </View>
            ) : isLoadingBookings && !refreshing ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
                <Text style={styles.loadingText}>Loading your reservations...</Text>
              </View>
            ) : userBookings.length === 0 ? (
              <View style={styles.emptyContainer}>
                <CalendarCheck color={colors.neutral.gray500} size={48} />
                <Text style={styles.emptyTitle}>No Active Reservations</Text>
                <Text style={styles.emptySubtitle}>
                  You have not placed any equipment or space bookings yet. Explore available inventory to reserve hardware.
                </Text>
                <TouchableOpacity
                  style={styles.resetFiltersBtn}
                  onPress={() => setActiveTab("inventory")}
                >
                  <Text style={styles.resetFiltersBtnText}>Browse Available Hardware</Text>
                </TouchableOpacity>
              </View>
            ) : (
              userBookings.map((booking) => {
                const statusStyle = getStatusStyle(booking.status);
                const isAccepted = booking.status?.toLowerCase() === "accepted";
                const isPaid = booking.paymentStatus?.toLowerCase() === "paid";
                const isEscrowReleased = Boolean(booking.escrowReleased);

                return (
                  <View key={booking.id} style={styles.bookingCard}>
                    <View style={styles.bookingHeaderRow}>
                      <View style={styles.bookingTitleCol}>
                        <Text style={styles.bookingDeviceName}>{booking.deviceName}</Text>
                        <Text style={styles.bookingIdText}>Booking #{booking.id}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: statusStyle.bg, borderColor: statusStyle.border },
                        ]}
                      >
                        <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>
                          {getStatusLabel(booking.status)}
                        </Text>
                      </View>
                    </View>

                    {/* Schedule Time */}
                    <View style={styles.scheduleBox}>
                      <Clock color={colors.neutral.gray500} size={14} />
                      <Text style={styles.scheduleTimeText}>
                        {formatDateTime(booking.startTime)} - {formatDateTime(booking.endTime)}
                      </Text>
                    </View>

                    {/* Escrow Status */}
                    {isEscrowReleased ? (
                      <View style={styles.escrowBadge}>
                        <CheckCircle2 color="#15803d" size={13} />
                        <Text style={styles.escrowBadgeText}>Escrow Funds Released</Text>
                      </View>
                    ) : (
                      <View style={styles.escrowHoldBadge}>
                        <ShieldCheck color="#1e40af" size={13} />
                        <Text style={styles.escrowHoldBadgeText}>Payment Held in Escrow</Text>
                      </View>
                    )}

                    {/* Decline / Cancellation Reason */}
                    {booking.rejectionReason ? (
                      <View style={styles.reasonBox}>
                        <Text style={styles.reasonLabel}>Decline Reason:</Text>
                        <Text style={styles.reasonText}>{booking.rejectionReason}</Text>
                      </View>
                    ) : null}

                    {/* Card Actions Footer */}
                    <View style={styles.bookingCardFooter}>
                      <Text style={styles.bookingCostText}>{formatNaira(booking.amount)}</Text>
                      <View style={styles.bookingActionsRow}>
                        {isAccepted && isPaid && !isEscrowReleased && (
                          <>
                            <TouchableOpacity
                              style={styles.handoverActionBtn}
                              onPress={() => handleOpenHandover(booking, "pickup")}
                            >
                              <ShieldCheck color="#2563eb" size={13} />
                              <Text style={styles.handoverActionBtnText}>Inspect & Pick Up</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.handoverActionBtnSecondary}
                              onPress={() => handleOpenHandover(booking, "return")}
                            >
                              <CheckCircle2 color="#059669" size={13} />
                              <Text style={styles.handoverActionBtnSecondaryText}>Verify Return</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.releaseEscrowBtn}
                              onPress={() => handleReleaseFunds(booking.id)}
                            >
                              <Text style={styles.releaseEscrowBtnText}>Release Funds</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.disputeBtn}
                              onPress={() => handleDispute(booking)}
                            >
                              <Text style={styles.disputeBtnText}>Dispute</Text>
                            </TouchableOpacity>
                          </>
                        )}
                        {isEscrowReleased && (
                          <TouchableOpacity
                            style={styles.rentAgainBtn}
                            onPress={() => setActiveTab("inventory")}
                          >
                            <RotateCcw color={colors.primary.DEFAULT} size={13} />
                            <Text style={styles.rentAgainBtnText}>Rent Again</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      {/* Interactive Booking Sheet Modal */}
      {bookingDevice && (
        <Modal visible animationType="slide" transparent onRequestClose={() => setBookingDevice(null)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Reserve Hardware</Text>
                  <Text style={styles.modalSubtitle}>{bookingDevice.deviceName}</Text>
                </View>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setBookingDevice(null)}
                >
                  <X color={colors.neutral.gray500} size={20} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Rate Card */}
                <View style={styles.rateBox}>
                  <View>
                    <Text style={styles.rateBoxLabel}>Base Rate</Text>
                    <Text style={styles.rateBoxVal}>{bookingDevice.hourlyRateFormatted}</Text>
                  </View>
                  {hasStudentDiscount && (
                    <View style={styles.modalStudentDiscountPill}>
                      <Zap color="#15803d" size={12} />
                      <Text style={styles.modalStudentDiscountText}>10% Student Discount</Text>
                    </View>
                  )}
                </View>

                {/* Rental Date Input */}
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

                {/* Start Time Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Start Time (HH:MM)</Text>
                  <TextInput
                    style={styles.textInput}
                    value={bookingTime}
                    onChangeText={setBookingTime}
                    placeholder="e.g. 10:00"
                    placeholderTextColor={colors.neutral.gray500}
                  />
                </View>

                {/* Duration Stepper */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Duration (Hours)</Text>
                  <View style={styles.stepperContainer}>
                    <TouchableOpacity
                      style={styles.stepperBtn}
                      onPress={() => setDurationHours((prev) => Math.max(1, prev - 1))}
                    >
                      <Minus color={colors.neutral.gray700} size={18} />
                    </TouchableOpacity>
                    <Text style={styles.stepperValText}>{durationHours} Hours</Text>
                    <TouchableOpacity
                      style={styles.stepperBtn}
                      onPress={() => setDurationHours((prev) => prev + 1)}
                    >
                      <Plus color={colors.neutral.gray700} size={18} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Price Breakdown Calculation */}
                {activeCostCalc && (
                  <View style={styles.priceBreakdownCard}>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownLabel}>
                        Rate ({durationHours} hrs @ {bookingDevice.hourlyRateFormatted})
                      </Text>
                      <Text style={styles.breakdownVal}>{activeCostCalc.formattedSubtotal}</Text>
                    </View>
                    {hasStudentDiscount && (
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownDiscountLabel}>Academy 10% Discount</Text>
                        <Text style={styles.breakdownDiscountVal}>
                          -{activeCostCalc.formattedDiscount}
                        </Text>
                      </View>
                    )}
                    <View style={styles.breakdownDivider} />
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownTotalLabel}>Estimated Total</Text>
                      <Text style={styles.breakdownTotalVal}>{activeCostCalc.formattedTotal}</Text>
                    </View>
                  </View>
                )}

                {/* Escrow Guarantee Notice */}
                <View style={styles.escrowNotice}>
                  <CreditCard color="#15803d" size={16} />
                  <Text style={styles.escrowNoticeText}>
                    Your payment is held safely in Bravework Escrow. Funds are released only after you complete and verify your rental session.
                  </Text>
                </View>

                {/* Confirm Button */}
                <TouchableOpacity
                  style={[styles.confirmBtn, isSubmittingBooking && styles.confirmBtnDisabled]}
                  onPress={handleConfirmReservation}
                  disabled={isSubmittingBooking}
                  activeOpacity={0.85}
                >
                  {isSubmittingBooking ? (
                    <ActivityIndicator size="small" color={colors.neutral.white} />
                  ) : (
                    <Text style={styles.confirmBtnText}>
                      Confirm Reservation ({activeCostCalc?.formattedTotal})
                    </Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* Handover Inspection Modal */}
      <HandoverModal
        visible={isHandoverModalOpen}
        booking={selectedBookingForHandover}
        mode={handoverMode}
        onClose={() => {
          setIsHandoverModalOpen(false);
          setSelectedBookingForHandover(null);
        }}
        onConfirmHandover={handleConfirmHandover}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: colors.secondary.DEFAULT,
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
    fontSize: 22,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray200,
    lineHeight: 17,
    marginBottom: 14,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 12,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  segmentBtnActive: {
    backgroundColor: colors.neutral.white,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.white,
  },
  segmentTextActive: {
    color: colors.secondary.DEFAULT,
    fontWeight: "bold",
  },
  stickyFilterBar: {
    backgroundColor: colors.neutral.white,
    paddingTop: 12,
    paddingBottom: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
    zIndex: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  categoryScroll: {
    paddingBottom: 4,
    gap: 6,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: colors.neutral.gray100,
    marginRight: 6,
  },
  catPillActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  catPillText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "600",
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
  discountBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  discountBannerText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#15803d",
    flex: 1,
  },
  hubInfoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    padding: 12,
    borderRadius: 14,
    marginBottom: 14,
    gap: 10,
  },
  hubInfoTextCol: {
    flex: 1,
  },
  hubInfoTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 2,
  },
  hubInfoSubtitle: {
    fontSize: 11,
    color: "#3b82f6",
    lineHeight: 15,
  },
  deviceCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    overflow: "hidden",
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  imageContainer: {
    height: 140,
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
    top: 10,
    left: 10,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  imageOverlayCategoryText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.neutral.white,
    textTransform: "uppercase",
  },
  imageOverlayVerified: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  imageOverlayVerifiedText: {
    fontSize: 10,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  cardContent: {
    padding: 14,
  },
  deviceTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  deviceNameText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginRight: 6,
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
    fontWeight: "500",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 11,
    color: colors.neutral.gray500,
    flex: 1,
  },
  amenitiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  amenityTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.neutral.gray50,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  amenityTagText: {
    fontSize: 10,
    color: colors.neutral.gray700,
    fontWeight: "500",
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
  discountPriceNote: {
    fontSize: 10,
    color: "#15803d",
    fontWeight: "bold",
  },
  bookButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  bookButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  loadingBox: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  emptyContainer: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginTop: 10,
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
    textAlign: "center",
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 16,
  },
  resetFiltersBtn: {
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  resetFiltersBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  authRequiredCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  authRequiredTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginTop: 10,
  },
  authRequiredSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 16,
  },
  loginBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  loginBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  bookingCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  bookingHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  bookingTitleCol: {
    flex: 1,
    marginRight: 8,
  },
  bookingDeviceName: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  bookingIdText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  scheduleBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.neutral.gray50,
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  scheduleTimeText: {
    fontSize: 11,
    color: colors.neutral.gray700,
    fontWeight: "500",
  },
  escrowBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  escrowBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#15803d",
  },
  escrowHoldBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#eff6ff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  escrowHoldBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1e40af",
  },
  reasonBox: {
    backgroundColor: "#fef2f2",
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  reasonLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#991b1b",
  },
  reasonText: {
    fontSize: 11,
    color: "#b91c1c",
    fontStyle: "italic",
    marginTop: 2,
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
  bookingActionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  releaseEscrowBtn: {
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  releaseEscrowBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 11,
  },
  disputeBtn: {
    backgroundColor: "#fef2f2",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  disputeBtnText: {
    color: colors.status.danger,
    fontWeight: "bold",
    fontSize: 11,
  },
  rentAgainBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ecfdf5",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#a7f3d0",
  },
  rentAgainBtnText: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
    fontSize: 11,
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
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  modalSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  rateBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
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
  modalStudentDiscountPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  modalStudentDiscountText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#15803d",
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
    paddingVertical: 9,
    fontSize: 13,
    color: colors.neutral.gray900,
  },
  stepperContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  stepperBtn: {
    width: 32,
    height: 32,
    backgroundColor: colors.neutral.white,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  stepperValText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  priceBreakdownCard: {
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  breakdownLabel: {
    fontSize: 12,
    color: colors.neutral.gray700,
  },
  breakdownVal: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray900,
  },
  breakdownDiscountLabel: {
    fontSize: 12,
    color: "#15803d",
    fontWeight: "600",
  },
  breakdownDiscountVal: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#15803d",
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: colors.neutral.gray200,
    marginVertical: 6,
  },
  breakdownTotalLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  breakdownTotalVal: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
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
    lineHeight: 15,
  },
  confirmBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  confirmBtnDisabled: {
    opacity: 0.6,
  },
  confirmBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
  handoverActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  handoverActionBtnText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#2563eb",
  },
  handoverActionBtnSecondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  handoverActionBtnSecondaryText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#059669",
  },
});
