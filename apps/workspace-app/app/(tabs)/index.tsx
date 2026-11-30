import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Text,
  Alert,
  TouchableOpacity,
} from "react-native";
import { colors } from "@bravework/theme";
import { useAuth } from "../../context/auth";
import {
  DashboardModule,
  UserProfile,
  Order,
  Course,
  Invoice,
  CustomOffer,
  Rental,
  Booking,
  WalletData,
  Referral,
  Coupon,
  NotificationItem,
} from "../../types/dashboard";

// Dashboard Header & Sub-navigation
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import ModuleTabs from "../../components/dashboard/ModuleTabs";

// Dashboard Module Sections
import OverviewSection from "../../components/dashboard/OverviewSection";
import OrdersSection from "../../components/dashboard/OrdersSection";
import CoursesSection from "../../components/dashboard/CoursesSection";
import InvoicesSection from "../../components/dashboard/InvoicesSection";
import CustomOffersSection from "../../components/dashboard/CustomOffersSection";
import RentalsSection from "../../components/dashboard/RentalsSection";
import BookingsSection from "../../components/dashboard/BookingsSection";
import WalletSection from "../../components/dashboard/WalletSection";
import ReferralsSection from "../../components/dashboard/ReferralsSection";
import NotificationsSection from "../../components/dashboard/NotificationsSection";

// Modals
import VerificationModal from "../../components/dashboard/modals/VerificationModal";
import EditProfileModal from "../../components/dashboard/modals/EditProfileModal";
import ReasonModal from "../../components/dashboard/modals/ReasonModal";
import RescheduleModal from "../../components/dashboard/modals/RescheduleModal";
import RentalFormModal from "../../components/dashboard/modals/RentalFormModal";
import CustomOfferModal from "../../components/dashboard/modals/CustomOfferModal";
import PayoutModal from "../../components/dashboard/modals/PayoutModal";
import CourseClassroomModal from "../../components/academy/CourseClassroomModal";
import PaymentCheckoutModal, { PaymentRequest } from "../../components/payment/PaymentCheckoutModal";
import OrderDetailsModal from "../../components/dashboard/modals/OrderDetailsModal";
import HandoverModal from "../../components/dashboard/modals/HandoverModal";
import { resolveNotificationRoute } from "../../utils/notificationUtils";

import { useRouter } from "expo-router";

export default function UserDashboardScreen() {
  const router = useRouter();
  const { user, apiClient, promptAuthWithIntent, signOut } = useAuth();

  useEffect(() => {
    console.log("[Workspace Dashboard Screen] Active user state changed:", JSON.stringify(user));
  }, [user]);

  // Active module & booking view state
  const [activeModule, setActiveModule] = useState<DashboardModule>("overview");
  const [bookingRole, setBookingRole] = useState<"renter" | "owner">("renter");

  // Dashboard Entity States
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [offers, setOffers] = useState<CustomOffer[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Loading & Error States
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Modal States
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState<boolean>(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState<boolean>(false);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState<boolean>(false);
  const [selectedBookingForReschedule, setSelectedBookingForReschedule] = useState<Booking | null>(null);
  const [isRentalFormModalOpen, setIsRentalFormModalOpen] = useState<boolean>(false);
  const [selectedRentalForEdit, setSelectedRentalForEdit] = useState<Rental | null>(null);
  const [isCustomOfferModalOpen, setIsCustomOfferModalOpen] = useState<boolean>(false);
  const [selectedOfferForEdit, setSelectedOfferForEdit] = useState<CustomOffer | null>(null);
  // Wallet Payout State
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState<boolean>(false);
  const [savedBankDetails, setSavedBankDetails] = useState<any>({
    bankCode: "058",
    bankName: "Guaranty Trust Bank (GTBank)",
    accountNumber: "0123456789",
    accountName: "Adewale O. Johnson",
  });
  const [selectedCourseForClassroom, setSelectedCourseForClassroom] = useState<Course | null>(null);
  const [activePaymentRequest, setActivePaymentRequest] = useState<PaymentRequest | null>(null);
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<Order | null>(null);
  const [isHandoverModalOpen, setIsHandoverModalOpen] = useState<boolean>(false);
  const [selectedBookingForHandover, setSelectedBookingForHandover] = useState<Booking | null>(null);
  const [handoverMode, setHandoverMode] = useState<"pickup" | "return">("pickup");

  // Generic Reason Modal State
  const [reasonModalState, setReasonModalState] = useState<{
    visible: boolean;
    title: string;
    subtitle?: string;
    confirmText: string;
    isDestructive: boolean;
    onConfirm: (reason: string) => Promise<void>;
  }>({
    visible: false,
    title: "",
    confirmText: "Submit",
    isDestructive: true,
    onConfirm: async () => {},
  });

  const roles = user?.roles || [];
  const isAdminOrInstructor =
    Array.isArray(roles) &&
    roles.some(
      (r: string) =>
        r.toLowerCase() === "admin" || r.toLowerCase() === "instructor"
    );
  const isAdmin =
    Array.isArray(roles) &&
    roles.some((r: string) => r.toLowerCase() === "admin");

  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  const handleSignOut = useCallback(() => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out of your Bravework Workspace account?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut();
            } catch (err: any) {
              console.error("[Dashboard] Error during signOut:", err);
            }
          },
        },
      ]
    );
  }, [signOut]);

  // Unified Dashboard Fetch
  const fetchDashboardData = useCallback(async () => {
    try {
      // 1. Profile
      const profileData = await apiClient.getUserProfile().catch(() => ({
        fullName: user?.name || user?.fullName || "Bravework Creator",
        email: user?.email || "",
      }));
      setProfile(profileData);

      // 2. Orders
      const ordersData = await apiClient.getUserOrders().catch(() => []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);

      // 3. Courses
      const coursesData = await apiClient.getUserCourses().catch(() => []);
      setCourses(Array.isArray(coursesData) ? coursesData : []);

      // 4. Invoices
      const invoicesData = await apiClient.getUserInvoices().catch(() => []);
      setInvoices(Array.isArray(invoicesData) ? invoicesData : []);

      // 5. Custom Offers
      const offersData = await apiClient.getUserCustomOffers().catch(() => []);
      setOffers(Array.isArray(offersData) ? offersData : []);

      // 6. Rentals
      const rentalsData = await apiClient.getUserRentals().catch(() => []);
      setRentals(Array.isArray(rentalsData) ? rentalsData : []);

      // 7. Bookings
      const bookingsData = await apiClient.getUserBookings(bookingRole).catch(() => []);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);

      // 8. Wallet
      const walletRes = await apiClient.getUserWallet().catch(() => ({
        balance: 0,
        breakdown: { referral: 0, rental: 0, used: 0 },
      }));
      setWalletData(walletRes);

      // 9. Referral Code & Referrals
      const refCodeRes: { referralCode?: string } = await apiClient.getUserReferralCode().catch(() => ({}));
      if (refCodeRes.referralCode) {
        setReferralCode(refCodeRes.referralCode);
      }
      const referralsData = await apiClient.getUserReferrals().catch(() => []);
      setReferrals(Array.isArray(referralsData) ? referralsData : []);

      // 10. Coupons (if instructor/admin)
      if (isAdminOrInstructor) {
        const couponsData = await apiClient.getUserCoupons().catch(() => []);
        setCoupons(Array.isArray(couponsData) ? couponsData : []);
      }

      // 11. Notifications
      const notifsData = await apiClient.getUserNotifications().catch(() => []);
      setNotifications(Array.isArray(notifsData) ? notifsData : []);
    } catch (error) {
      console.error("[Dashboard] Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [apiClient, user, bookingRole, isAdminOrInstructor]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  // Profile Actions
  const handleUpdateProfile = async (updatedData: Partial<UserProfile>) => {
    const updated = await apiClient.updateUserProfile(updatedData);
    setProfile(updated);
    fetchDashboardData();
  };

  const handleSubmitVerification = async (formData: any) => {
    await apiClient.submitVerification(formData);
    fetchDashboardData();
  };

  // Invoices Actions
  const handleMarkInvoicePaid = async (invoiceId: string) => {
    await apiClient.updateInvoiceStatus(invoiceId, "Paid");
    Alert.alert("Invoice Updated", "Invoice marked as paid.");
    fetchDashboardData();
  };

  // Custom Offers Actions
  const handleSaveCustomOffer = async (offerData: Record<string, any>) => {
    if (selectedOfferForEdit) {
      await apiClient.updateCustomOffer(String(selectedOfferForEdit.id), offerData);
    } else {
      await apiClient.createCustomOffer(offerData);
    }
    fetchDashboardData();
  };

  const handleDeleteOffer = (offerId: string) => {
    Alert.alert("Delete Offer", "Are you sure you want to delete this custom offer?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await apiClient.deleteCustomOffer(offerId);
          fetchDashboardData();
        },
      },
    ]);
  };

  const handleAcceptOffer = async (offerId: string) => {
    const offer = offers.find((o) => String(o.id) === String(offerId));
    setActivePaymentRequest({
      type: "custom-offer",
      id: offerId,
      title: offer?.description || `Custom Offer #${offerId}`,
      amountKobo: offer?.offerAmount,
      orderId: typeof offer?.orderId === "number" ? offer.orderId : undefined,
    });
  };

  const handleRejectOfferClick = (offer: CustomOffer) => {
    setReasonModalState({
      visible: true,
      title: "Reject Custom Offer",
      subtitle: `Please provide a reason for declining Offer #${offer.id}.`,
      confirmText: "Reject Offer",
      isDestructive: true,
      onConfirm: async (reason: string) => {
        await apiClient.rejectCustomOffer(String(offer.id), reason);
        fetchDashboardData();
      },
    });
  };

  // Rentals Actions
  const handleSaveRental = async (rentalData: Record<string, any>) => {
    if (selectedRentalForEdit) {
      await apiClient.updateRental(selectedRentalForEdit.id, rentalData);
    } else {
      await apiClient.createRental(rentalData);
    }
    fetchDashboardData();
  };

  const handleDeleteRental = (rentalId: number) => {
    Alert.alert("Delete Listing", "Are you sure you want to remove this device listing?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await apiClient.deleteRental(rentalId);
          fetchDashboardData();
        },
      },
    ]);
  };

  // Bookings Actions
  const handleAcceptBooking = async (bookingId: number) => {
    await apiClient.updateBookingStatus(bookingId, "accepted");
    Alert.alert("Booking Accepted", "You have accepted the booking request.");
    fetchDashboardData();
  };

  const handleDeclineBookingClick = (booking: Booking) => {
    setReasonModalState({
      visible: true,
      title: "Decline Booking Request",
      subtitle: `Please specify why you are declining the request for ${booking.deviceName}.`,
      confirmText: "Decline Request",
      isDestructive: true,
      onConfirm: async (reason: string) => {
        await apiClient.updateBookingStatus(booking.id, "declined", reason);
        fetchDashboardData();
      },
    });
  };

  const handleCancelBookingClick = (booking: Booking) => {
    setReasonModalState({
      visible: true,
      title: "Cancel Booking Request",
      subtitle: `Are you sure you want to cancel your booking request for ${booking.deviceName}?`,
      confirmText: "Confirm Cancellation",
      isDestructive: true,
      onConfirm: async (reason: string) => {
        await apiClient.updateBookingStatus(booking.id, "cancelled", reason);
        fetchDashboardData();
      },
    });
  };

  const handleRescheduleSubmit = async (startTime: string, durationHours: string) => {
    if (!selectedBookingForReschedule) return;
    await apiClient.rescheduleBooking(selectedBookingForReschedule.id, {
      startTime,
      durationHours,
    });
    fetchDashboardData();
  };

  const handleReleaseFunds = (bookingId: number) => {
    Alert.alert(
      "Release Escrow Funds",
      "Are you sure you want to release the escrow funds to the device owner? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm Release",
          onPress: async () => {
            await apiClient.releaseBookingFunds(bookingId);
            Alert.alert("Funds Released", "Escrow payment has been released to the owner.");
            fetchDashboardData();
          },
        },
      ]
    );
  };

  const handleDisputeClick = (booking: Booking) => {
    setReasonModalState({
      visible: true,
      title: "File an Escrow Dispute",
      subtitle: `Please detail the issue with ${booking.deviceName}. Our support team will verify your claim with the owner.`,
      confirmText: "Submit Dispute",
      isDestructive: true,
      onConfirm: async (reason: string) => {
        await apiClient.disputeBooking(booking.id, reason);
        Alert.alert("Dispute Filed", "Your dispute claim has been logged for review.");
        fetchDashboardData();
      },
    });
  };

  const handlePayNow = (bookingId: number) => {
    const booking = bookings.find((b) => b.id === bookingId);
    setActivePaymentRequest({
      type: "rental",
      id: bookingId,
      title: booking?.deviceName ? `Rental: ${booking.deviceName}` : `Booking #${bookingId}`,
      amountKobo: booking?.amount,
      orderId: bookingId,
    });
  };

  const handleRentAgain = (rentalId: number) => {
    setActiveModule("rentals");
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
    fetchDashboardData();
  };

  // Wallet Actions
  const handleRequestPayout = async (payoutData: any) => {
    await apiClient.requestPayout(payoutData);
    fetchDashboardData();
  };

  // Referrals Actions
  const handleGenerateReferralCode = async () => {
    const res = await apiClient.generateReferralCode();
    if (res.referralCode) {
      setReferralCode(res.referralCode);
    }
    fetchDashboardData();
  };

  const handleCreateCoupon = async (code: string, expiry: string) => {
    await apiClient.createCoupon({ couponCode: code, expirationDate: expiry });
    fetchDashboardData();
  };

  // Notifications Actions
  const handleMarkNotificationRead = async (id: string) => {
    await apiClient.markNotificationAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = async () => {
    const unreadIds = notifications.filter((n) => !n.isRead).map((n) => String(n.id));
    if (unreadIds.length === 0) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await apiClient.markAllNotificationsAsRead(unreadIds);
  };

  const handleNotificationPress = (item: NotificationItem) => {
    const route = resolveNotificationRoute(item);
    setActiveModule(route.module);

    if (route.module === "orders" && route.targetId) {
      const matchedOrder = orders.find((o) => String(o.id) === String(route.targetId));
      if (matchedOrder) {
        setSelectedOrderForDetails(matchedOrder);
      }
    } else if (route.module === "offers" && route.targetId) {
      const matchedOffer = offers.find((o) => String(o.id) === String(route.targetId));
      if (matchedOffer) {
        setSelectedOfferForEdit(matchedOffer);
      }
    }
  };

  // Periodic Background Polling for Notifications
  useEffect(() => {
    if (!user) return;
    const pollInterval = setInterval(() => {
      apiClient.getUserNotifications().then((freshNotifs) => {
        if (Array.isArray(freshNotifs)) {
          setNotifications(freshNotifs);
        }
      }).catch(() => {});
    }, 30000);

    return () => clearInterval(pollInterval);
  }, [user, apiClient]);

  // Render Current Module Section
  const renderActiveSection = () => {
    switch (activeModule) {
      case "overview":
        return (
          <OverviewSection
            profile={profile}
            ordersCount={orders.length}
            coursesCount={courses.length}
            bookingsCount={bookings.length}
            walletBalanceKobo={walletData?.balance || 0}
            isAdmin={isAdmin}
            onVerifyPress={() => setIsVerificationModalOpen(true)}
            onEditProfilePress={() => setIsEditProfileModalOpen(true)}
            onNavigateModule={setActiveModule}
            onSignOut={handleSignOut}
          />
        );

      case "orders":
        return (
          <OrdersSection
            orders={orders}
            onOrderPress={(order) => setSelectedOrderForDetails(order)}
          />
        );

      case "courses":
        return (
          <CoursesSection
            courses={courses}
            onCoursePress={(course) => setSelectedCourseForClassroom(course)}
          />
        );

      case "invoices":
        return (
          <InvoicesSection
            invoices={invoices}
            onMarkPaid={handleMarkInvoicePaid}
            onPayInvoice={(inv) =>
              setActivePaymentRequest({
                type: "invoice",
                id: inv.id,
                title: `Invoice #${inv.id}`,
                amountKobo: inv.amount,
              })
            }
          />
        );

      case "offers":
        return (
          <CustomOffersSection
            offers={offers}
            isAdmin={isAdminOrInstructor}
            onCreateOffer={() => {
              setSelectedOfferForEdit(null);
              setIsCustomOfferModalOpen(true);
            }}
            onEditOffer={(offer) => {
              setSelectedOfferForEdit(offer);
              setIsCustomOfferModalOpen(true);
            }}
            onDeleteOffer={handleDeleteOffer}
            onAcceptOffer={handleAcceptOffer}
            onRejectOffer={handleRejectOfferClick}
          />
        );

      case "rentals":
        return (
          <RentalsSection
            rentals={rentals}
            isUserVerified={profile?.isVerified}
            onListDevicePress={() => {
              setSelectedRentalForEdit(null);
              setIsRentalFormModalOpen(true);
            }}
            onEditRentalPress={(rental) => {
              setSelectedRentalForEdit(rental);
              setIsRentalFormModalOpen(true);
            }}
            onDeleteRentalPress={handleDeleteRental}
          />
        );

      case "bookings":
        return (
          <BookingsSection
            bookings={bookings}
            bookingRole={bookingRole}
            onRoleChange={(newRole) => {
              setBookingRole(newRole);
            }}
            onAcceptBooking={handleAcceptBooking}
            onDeclineBooking={handleDeclineBookingClick}
            onCancelBooking={handleCancelBookingClick}
            onRescheduleBooking={(booking) => {
              setSelectedBookingForReschedule(booking);
              setIsRescheduleModalOpen(true);
            }}
            onReleaseFunds={handleReleaseFunds}
            onDisputeBooking={handleDisputeClick}
            onPayNow={handlePayNow}
            onRentAgain={handleRentAgain}
            onOpenHandover={handleOpenHandover}
          />
        );

      case "wallet":
        return (
          <WalletSection
            walletData={walletData}
            savedBank={savedBankDetails}
            onRequestPayoutPress={() => setIsPayoutModalOpen(true)}
          />
        );

      case "referrals":
        return (
          <ReferralsSection
            referralCode={referralCode}
            referrals={referrals}
            coupons={coupons}
            isAdminOrInstructor={isAdminOrInstructor}
            onGenerateCode={handleGenerateReferralCode}
            onCreateCoupon={handleCreateCoupon}
          />
        );

      case "notifications":
        return (
          <NotificationsSection
            notifications={notifications}
            onMarkRead={handleMarkNotificationRead}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onNotificationPress={handleNotificationPress}
            onAcceptOffer={handleAcceptOffer}
            onRejectOffer={handleRejectOfferClick}
          />
        );

      default:
        return null;
    }
  };

  if (!user) {
    return (
      <View style={styles.screenWrapper}>
        <ScrollView contentContainerStyle={styles.guestContainer}>
          <View style={styles.guestCard}>
            <View style={styles.guestBadge}>
              <Text style={styles.guestBadgeText}>Member Workspace</Text>
            </View>
            <Text style={styles.guestTitle}>Your Creative Command Center</Text>
            <Text style={styles.guestSubtitle}>
              Sign in to manage your active studio orders, enrolled academy classes, equipment rentals, and withdrawable balance.
            </Text>

            <View style={styles.guestFeaturesList}>
              <View style={styles.guestFeatureRow}>
                <Text style={styles.bulletText}>•</Text>
                <Text style={styles.guestFeatureText}>Track active studio projects and custom offers</Text>
              </View>
              <View style={styles.guestFeatureRow}>
                <Text style={styles.bulletText}>•</Text>
                <Text style={styles.guestFeatureText}>Access enrolled courses, lessons, and certificates</Text>
              </View>
              <View style={styles.guestFeatureRow}>
                <Text style={styles.bulletText}>•</Text>
                <Text style={styles.guestFeatureText}>Manage hardware rentals and escrow payments</Text>
              </View>
              <View style={styles.guestFeatureRow}>
                <Text style={styles.bulletText}>•</Text>
                <Text style={styles.guestFeatureText}>View wallet balance and request instant payouts</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.guestLoginBtn}
              onPress={() =>
                promptAuthWithIntent({
                  type: "view_reservations",
                  title: "Creator Dashboard",
                  payload: {},
                  targetTab: "index",
                })
              }
            >
              <Text style={styles.guestLoginBtnText}>Sign In To Dashboard</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.guestSignupBtn}
              onPress={() => router.push("/auth/signup")}
            >
              <Text style={styles.guestSignupBtnText}>Create Free Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.screenWrapper}>
      {/* Top Profile & Alert Header */}
      <DashboardHeader
        profile={profile}
        user={user}
        unreadNotificationsCount={unreadNotificationsCount}
        onNotificationsPress={() => setActiveModule("notifications")}
        onProfilePress={() => setIsEditProfileModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Horizontal Module Tabs Bar */}
      <ModuleTabs
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        unreadCount={unreadNotificationsCount}
        roles={user?.roles || []}
      />

      {/* Main Module Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary.DEFAULT]}
            tintColor={colors.primary.DEFAULT}
          />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
            <Text style={styles.loadingText}>Loading dashboard...</Text>
          </View>
        ) : (
          renderActiveSection()
        )}
      </ScrollView>

      {/* Modals */}
      <VerificationModal
        visible={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        onSubmit={handleSubmitVerification}
      />

      <EditProfileModal
        visible={isEditProfileModalOpen}
        profile={profile}
        onClose={() => setIsEditProfileModalOpen(false)}
        onSave={handleUpdateProfile}
        onSignOut={handleSignOut}
      />

      <ReasonModal
        visible={reasonModalState.visible}
        title={reasonModalState.title}
        subtitle={reasonModalState.subtitle}
        confirmText={reasonModalState.confirmText}
        isDestructive={reasonModalState.isDestructive}
        onClose={() => setReasonModalState((p) => ({ ...p, visible: false }))}
        onConfirm={reasonModalState.onConfirm}
      />

      <RescheduleModal
        visible={isRescheduleModalOpen}
        booking={selectedBookingForReschedule}
        onClose={() => {
          setIsRescheduleModalOpen(false);
          setSelectedBookingForReschedule(null);
        }}
        onReschedule={handleRescheduleSubmit}
      />

      <RentalFormModal
        visible={isRentalFormModalOpen}
        rentalToEdit={selectedRentalForEdit}
        onClose={() => {
          setIsRentalFormModalOpen(false);
          setSelectedRentalForEdit(null);
        }}
        onSave={handleSaveRental}
      />

      <CustomOfferModal
        visible={isCustomOfferModalOpen}
        offerToEdit={selectedOfferForEdit}
        orders={orders}
        onClose={() => {
          setIsCustomOfferModalOpen(false);
          setSelectedOfferForEdit(null);
        }}
        onSave={handleSaveCustomOffer}
      />

      <PayoutModal
        visible={isPayoutModalOpen}
        availableBalanceKobo={walletData?.balance || 0}
        initialBankDetails={savedBankDetails}
        onClose={() => setIsPayoutModalOpen(false)}
        onRequestPayout={handleRequestPayout}
        onSaveBankDetails={(bank) => setSavedBankDetails(bank)}
      />

      <CourseClassroomModal
        visible={!!selectedCourseForClassroom}
        course={selectedCourseForClassroom}
        allCourses={courses}
        onClose={() => setSelectedCourseForClassroom(null)}
        onProgressChange={fetchDashboardData}
      />

      <PaymentCheckoutModal
        visible={!!activePaymentRequest}
        paymentRequest={activePaymentRequest}
        onClose={() => setActivePaymentRequest(null)}
        onSuccess={() => {
          setActivePaymentRequest(null);
          fetchDashboardData();
        }}
      />

      <OrderDetailsModal
        visible={!!selectedOrderForDetails}
        order={selectedOrderForDetails}
        onClose={() => setSelectedOrderForDetails(null)}
        onPayBalance={(order, balanceKobo) => {
          setSelectedOrderForDetails(null);
          setActivePaymentRequest({
            type: "custom-offer",
            id: order.id,
            title: order.serviceName || order.title || `Project #${order.id}`,
            amountKobo: balanceKobo,
            orderId: typeof order.id === "number" ? order.id : undefined,
          });
        }}
        onUploadFile={async (orderId, fileData) => {
          await apiClient.uploadOrderFile(orderId, fileData);
          fetchDashboardData();
        }}
      />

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
  screenWrapper: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: colors.neutral.gray500,
    fontWeight: "500",
  },
  guestContainer: {
    padding: 20,
    paddingTop: 40,
    justifyContent: "center",
  },
  guestCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  guestBadge: {
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#a7f3d0",
  },
  guestBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    textTransform: "uppercase",
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 8,
  },
  guestSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray500,
    lineHeight: 18,
    marginBottom: 20,
  },
  guestFeaturesList: {
    backgroundColor: colors.neutral.gray50,
    padding: 14,
    borderRadius: 14,
    marginBottom: 20,
    gap: 10,
  },
  guestFeatureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bulletText: {
    fontSize: 16,
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  guestFeatureText: {
    fontSize: 12,
    color: colors.neutral.gray900,
    fontWeight: "500",
    flex: 1,
  },
  guestLoginBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  guestLoginBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
  guestSignupBtn: {
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  guestSignupBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 14,
  },
});
