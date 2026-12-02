import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { colors } from "@bravework/theme";
import {
  CalendarCheck,
  Clock,
  User,
  ShieldCheck,
  CheckCircle,
  RotateCcw,
  AlertTriangle,
  CreditCard,
} from "lucide-react-native";
import { Booking } from "../../types/dashboard";
import { formatNaira, formatDateTime, getStatusStyle, getStatusLabel } from "../../utils/formatters";

interface BookingsSectionProps {
  bookings: Booking[];
  bookingRole: "renter" | "owner";
  onRoleChange: (role: "renter" | "owner") => void;
  onAcceptBooking: (bookingId: number) => void;
  onDeclineBooking: (booking: Booking) => void;
  onCancelBooking: (booking: Booking) => void;
  onRescheduleBooking: (booking: Booking) => void;
  onReleaseFunds: (bookingId: number) => void;
  onDisputeBooking: (booking: Booking) => void;
  onPayNow: (bookingId: number) => void;
  onRentAgain: (rentalId: number) => void;
  onOpenHandover?: (booking: Booking, mode: "pickup" | "return") => void;
}

export default function BookingsSection({
  bookings,
  bookingRole,
  onRoleChange,
  onAcceptBooking,
  onDeclineBooking,
  onCancelBooking,
  onRescheduleBooking,
  onReleaseFunds,
  onDisputeBooking,
  onPayNow,
  onRentAgain,
  onOpenHandover,
}: BookingsSectionProps) {
  const isOwnerMode = bookingRole === "owner";

  return (
    <View style={styles.container}>
      {/* Sub-tab segment switch */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, !isOwnerMode && styles.segmentBtnActive]}
          onPress={() => onRoleChange("renter")}
        >
          <Text style={[styles.segmentBtnText, !isOwnerMode && styles.segmentBtnTextActive]}>
            My Bookings (Renter)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentBtn, isOwnerMode && styles.segmentBtnActive]}
          onPress={() => onRoleChange("owner")}
        >
          <Text style={[styles.segmentBtnText, isOwnerMode && styles.segmentBtnTextActive]}>
            Rental Requests (Owner)
          </Text>
        </TouchableOpacity>
      </View>

      {bookings.length === 0 ? (
        <View style={styles.emptyCard}>
          <CalendarCheck color={colors.neutral.gray500} size={36} />
          <Text style={styles.emptyTitle}>
            {isOwnerMode ? "No Rental Requests" : "No Active Bookings"}
          </Text>
          <Text style={styles.emptySubtitle}>
            {isOwnerMode
              ? "Requests to book your hardware and spaces will appear here."
              : "Bookings you make for studio spaces and devices will appear here."}
          </Text>
        </View>
      ) : (
        bookings.map((booking) => {
          const statusStyle = getStatusStyle(booking.status);
          const isPending = booking.status?.toLowerCase() === "pending";
          const isAccepted = booking.status?.toLowerCase() === "accepted";
          const isPaid = booking.paymentStatus?.toLowerCase() === "paid";
          const isEscrowReleased = Boolean(booking.escrowReleased);
          const isCompleted = booking.status?.toLowerCase() === "completed";

          const counterpartyName = isOwnerMode
            ? booking.renterName || "Renter"
            : booking.ownerName || "Device Owner";
          const counterpartyVerified = isOwnerMode ? booking.renterVerified : booking.ownerVerified;

          return (
            <View key={booking.id} style={styles.bookingCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.deviceInfoCol}>
                  <Text style={styles.deviceNameText}>{booking.deviceName}</Text>
                  <View style={styles.counterpartyRow}>
                    <User color={colors.neutral.gray500} size={13} />
                    <Text style={styles.counterpartyLabel}>
                      {isOwnerMode ? "Renter:" : "Owner:"}
                    </Text>
                    <Text style={styles.counterpartyNameText}>{counterpartyName}</Text>
                    {counterpartyVerified && (
                      <ShieldCheck color={colors.primary.DEFAULT} size={13} />
                    )}
                  </View>
                </View>

                <View style={styles.statusCol}>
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
                  <Text style={styles.amountText}>{formatNaira(booking.amount)}</Text>
                </View>
              </View>

              {/* Booking Schedule */}
              <View style={styles.scheduleBox}>
                <Clock color={colors.neutral.gray500} size={14} />
                <View style={styles.scheduleTextCol}>
                  <Text style={styles.scheduleTimeText}>
                    {formatDateTime(booking.startTime)} - {formatDateTime(booking.endTime)}
                  </Text>
                </View>
              </View>

              {/* Escrow Status Indicator */}
              {isEscrowReleased ? (
                <View style={styles.escrowBadge}>
                  <CheckCircle color="#15803d" size={13} />
                  <Text style={styles.escrowBadgeText}>Escrow Funds Released</Text>
                </View>
              ) : null}

              {/* Decline / Cancellation Reason */}
              {booking.rejectionReason ? (
                <View style={styles.reasonBox}>
                  <Text style={styles.reasonLabel}>Decline Reason:</Text>
                  <Text style={styles.reasonText}>{booking.rejectionReason}</Text>
                </View>
              ) : null}
              {booking.cancellationReason ? (
                <View style={styles.reasonBox}>
                  <Text style={styles.reasonLabel}>Cancellation Reason:</Text>
                  <Text style={styles.reasonText}>{booking.cancellationReason}</Text>
                </View>
              ) : null}

              {/* Actions Toolbar */}
              <View style={styles.actionsRow}>
                {/* Owner Actions */}
                {isOwnerMode && isPending && (
                  <>
                    <TouchableOpacity
                      style={styles.primaryActionBtn}
                      onPress={() => onAcceptBooking(booking.id)}
                    >
                      <Text style={styles.primaryActionText}>Accept Request</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.dangerActionBtn}
                      onPress={() => onDeclineBooking(booking)}
                    >
                      <Text style={styles.dangerActionText}>Decline</Text>
                    </TouchableOpacity>
                  </>
                )}

                {/* Renter Actions */}
                {!isOwnerMode && (
                  <>
                    {isPending && (
                      <>
                        <TouchableOpacity
                          style={styles.secondaryActionBtn}
                          onPress={() => onRescheduleBooking(booking)}
                        >
                          <Text style={styles.secondaryActionText}>Reschedule</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.dangerActionBtn}
                          onPress={() => onCancelBooking(booking)}
                        >
                          <Text style={styles.dangerActionText}>Cancel</Text>
                        </TouchableOpacity>
                      </>
                    )}

                    {isAccepted && !isEscrowReleased && (
                      <>
                        <TouchableOpacity
                          style={styles.secondaryActionBtn}
                          onPress={() => onRescheduleBooking(booking)}
                        >
                          <Text style={styles.secondaryActionText}>Reschedule</Text>
                        </TouchableOpacity>

                        {isPaid ? (
                          <>
                            {onOpenHandover && (
                              <TouchableOpacity
                                style={[styles.primaryActionBtn, { backgroundColor: "#0284c7" }]}
                                onPress={() => onOpenHandover(booking, "pickup")}
                              >
                                <Text style={styles.primaryActionText}>Inspect & Pick Up</Text>
                              </TouchableOpacity>
                            )}
                            {onOpenHandover && (
                              <TouchableOpacity
                                style={[styles.secondaryActionBtn, { borderColor: "#16a34a" }]}
                                onPress={() => onOpenHandover(booking, "return")}
                              >
                                <Text style={[styles.secondaryActionText, { color: "#16a34a" }]}>
                                  Verify Return
                                </Text>
                              </TouchableOpacity>
                            )}
                            <TouchableOpacity
                              style={styles.primaryActionBtn}
                              onPress={() => onReleaseFunds(booking.id)}
                            >
                              <Text style={styles.primaryActionText}>Release Funds</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.dangerActionBtn}
                              onPress={() => onDisputeBooking(booking)}
                            >
                              <Text style={styles.dangerActionText}>Dispute</Text>
                            </TouchableOpacity>
                          </>
                        ) : (
                          <TouchableOpacity
                            style={styles.primaryActionBtn}
                            onPress={() => onPayNow(booking.id)}
                          >
                            <CreditCard color={colors.neutral.white} size={14} />
                            <Text style={styles.primaryActionText}>Pay Now</Text>
                          </TouchableOpacity>
                        )}
                      </>
                    )}

                    {isEscrowReleased && (
                      <TouchableOpacity
                        style={styles.rentAgainBtn}
                        onPress={() => onRentAgain(booking.rentalId)}
                      >
                        <RotateCcw color={colors.primary.DEFAULT} size={14} />
                        <Text style={styles.rentAgainText}>Rent Again</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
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
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: colors.neutral.gray100,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  segmentBtnActive: {
    backgroundColor: colors.neutral.white,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.neutral.gray500,
  },
  segmentBtnTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  bookingCard: {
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
  cardHeaderRow: {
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
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    marginBottom: 4,
  },
  counterpartyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  counterpartyLabel: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  counterpartyNameText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  statusCol: {
    alignItems: "flex-end",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 4,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  amountText: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  scheduleBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    padding: 10,
    borderRadius: 8,
    gap: 8,
    marginBottom: 10,
  },
  scheduleTextCol: {
    flex: 1,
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
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginBottom: 10,
    alignSelf: "flex-start",
  },
  escrowBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#15803d",
  },
  reasonBox: {
    backgroundColor: "#fef2f2",
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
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
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
    justifyContent: "flex-end",
  },
  primaryActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  primaryActionText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  secondaryActionBtn: {
    backgroundColor: "#eff6ff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  secondaryActionText: {
    color: "#2563eb",
    fontWeight: "bold",
    fontSize: 12,
  },
  dangerActionBtn: {
    backgroundColor: "#fef2f2",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  dangerActionText: {
    color: colors.status.danger,
    fontWeight: "bold",
    fontSize: 12,
  },
  rentAgainBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ecfdf5",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: "#a7f3d0",
  },
  rentAgainText: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
    fontSize: 12,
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
  },
});
