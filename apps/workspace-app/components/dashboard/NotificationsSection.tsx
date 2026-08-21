import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import {
  Bell,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Check,
} from "lucide-react-native";
import { NotificationItem, CustomOffer } from "../../types/dashboard";
import { formatNaira, formatDateTime, getStatusStyle } from "../../utils/formatters";

interface NotificationsSectionProps {
  notifications: NotificationItem[];
  onMarkRead: (notificationId: string) => void;
  onAcceptOffer: (offerId: string) => void;
  onRejectOffer: (offer: CustomOffer) => void;
}

export default function NotificationsSection({
  notifications,
  onMarkRead,
  onAcceptOffer,
  onRejectOffer,
}: NotificationsSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Notifications & Alerts ({notifications.length})</Text>

      {notifications.length === 0 ? (
        <View style={styles.emptyCard}>
          <Bell color={colors.neutral.gray500} size={36} />
          <Text style={styles.emptyTitle}>No Notifications</Text>
          <Text style={styles.emptySubtitle}>
            You are all caught up! New order updates, booking alerts, and offers will show here.
          </Text>
        </View>
      ) : (
        notifications.map((item) => {
          const isOfferNotification = Boolean(item.offerId || item.link?.includes("custom-offers"));
          const isExpired =
            item.offerExpiresAt && new Date(item.offerExpiresAt) < new Date();
          const canActOnOffer =
            isOfferNotification &&
            item.offerStatus?.toLowerCase() === "pending" &&
            !isExpired &&
            Boolean(item.offerId);

          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.notificationCard, !item.isRead && styles.unreadNotificationCard]}
              onPress={() => !item.isRead && onMarkRead(item.id)}
              activeOpacity={0.8}
            >
              <View style={styles.headerRow}>
                <View style={styles.titleRow}>
                  <View
                    style={[
                      styles.iconCircle,
                      !item.isRead ? styles.iconCircleUnread : styles.iconCircleRead,
                    ]}
                  >
                    <Bell
                      color={!item.isRead ? colors.primary.DEFAULT : colors.neutral.gray500}
                      size={14}
                    />
                  </View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                </View>
                <Text style={styles.timeText}>{formatDateTime(item.createdAt)}</Text>
              </View>

              <Text style={styles.messageText}>{item.message}</Text>

              {/* Actionable Custom Offer Details */}
              {isOfferNotification && item.offerAmount ? (
                <View style={styles.offerBox}>
                  <View style={styles.offerAmountRow}>
                    <Text style={styles.offerAmountLabel}>Offer Amount:</Text>
                    <Text style={styles.offerAmountValue}>
                      {formatNaira(item.offerAmount)}
                    </Text>
                  </View>

                  {item.offerExpiresAt ? (
                    <View style={styles.offerExpireRow}>
                      <Clock color={isExpired ? colors.status.danger : colors.neutral.gray500} size={12} />
                      <Text
                        style={[
                          styles.offerExpireText,
                          isExpired && { color: colors.status.danger, fontWeight: "bold" },
                        ]}
                      >
                        Expires: {formatDateTime(item.offerExpiresAt)} {isExpired ? "(Expired)" : ""}
                      </Text>
                    </View>
                  ) : null}

                  {canActOnOffer && (
                    <View style={styles.offerActionsRow}>
                      <TouchableOpacity
                        style={styles.acceptOfferBtn}
                        onPress={() => item.offerId && onAcceptOffer(item.offerId)}
                      >
                        <CheckCircle color={colors.neutral.white} size={14} />
                        <Text style={styles.acceptOfferText}>Accept Offer</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.rejectOfferBtn}
                        onPress={() =>
                          onRejectOffer({
                            id: item.offerId!,
                            offerAmount: item.offerAmount!,
                            description: item.offerDescription || item.message,
                            status: item.offerStatus || "pending",
                          })
                        }
                      >
                        <XCircle color={colors.status.danger} size={14} />
                        <Text style={styles.rejectOfferText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ) : null}

              {!item.isRead && (
                <View style={styles.unreadIndicatorRow}>
                  <View style={styles.unreadDot} />
                  <Text style={styles.unreadLabel}>Tap to mark as read</Text>
                </View>
              )}
            </TouchableOpacity>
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 12,
  },
  notificationCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 10,
  },
  unreadNotificationCard: {
    borderColor: "#a7f3d0",
    backgroundColor: "#f0fdf4",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  iconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleUnread: {
    backgroundColor: "#ecfdf5",
  },
  iconCircleRead: {
    backgroundColor: colors.neutral.gray100,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  timeText: {
    fontSize: 10,
    color: colors.neutral.gray500,
  },
  messageText: {
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 16,
    marginBottom: 6,
  },
  offerBox: {
    backgroundColor: colors.neutral.white,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginTop: 6,
    marginBottom: 4,
  },
  offerAmountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  offerAmountLabel: {
    fontSize: 11,
    color: colors.neutral.gray500,
    fontWeight: "600",
  },
  offerAmountValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  offerExpireRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 8,
  },
  offerExpireText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  offerActionsRow: {
    flexDirection: "row",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 8,
  },
  acceptOfferBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 7,
    borderRadius: 6,
    gap: 4,
  },
  acceptOfferText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 11,
  },
  rejectOfferBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fee2e2",
    paddingVertical: 7,
    borderRadius: 6,
    gap: 4,
  },
  rejectOfferText: {
    color: colors.status.danger,
    fontWeight: "bold",
    fontSize: 11,
  },
  unreadIndicatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary.DEFAULT,
  },
  unreadLabel: {
    fontSize: 10,
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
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
  },
});
