import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import {
  Bell,
  CheckCircle,
  XCircle,
  Clock,
  CheckCheck,
  Tag,
  Briefcase,
  Calendar,
  Layers,
} from "lucide-react-native";
import { NotificationItem, CustomOffer } from "../../types/dashboard";
import { formatNaira, formatDateTime } from "../../utils/formatters";
import {
  countUnreadNotifications,
  filterNotifications,
  NotificationFilterType,
  isOfferNotification,
  isProjectNotification,
} from "../../utils/notificationUtils";

interface NotificationsSectionProps {
  notifications: NotificationItem[];
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead?: () => void;
  onNotificationPress?: (item: NotificationItem) => void;
  onAcceptOffer: (offerId: string) => void;
  onRejectOffer: (offer: CustomOffer) => void;
}

export default function NotificationsSection({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNotificationPress,
  onAcceptOffer,
  onRejectOffer,
}: NotificationsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<NotificationFilterType>("all");

  const unreadCount = useMemo(() => countUnreadNotifications(notifications), [notifications]);
  const offerCount = useMemo(() => notifications.filter(isOfferNotification).length, [notifications]);
  const projectCount = useMemo(() => notifications.filter(isProjectNotification).length, [notifications]);

  const filteredNotifications = useMemo(
    () => filterNotifications(notifications, activeFilter),
    [notifications, activeFilter]
  );

  const getNotificationIcon = (item: NotificationItem) => {
    if (isOfferNotification(item)) {
      return <Tag color={!item.isRead ? colors.primary.DEFAULT : colors.neutral.gray500} size={14} />;
    }
    if (isProjectNotification(item)) {
      return <Briefcase color={!item.isRead ? colors.secondary.DEFAULT : colors.neutral.gray500} size={14} />;
    }
    return <Bell color={!item.isRead ? colors.primary.DEFAULT : colors.neutral.gray500} size={14} />;
  };

  return (
    <View style={styles.container}>
      {/* Header with Title and Mark All Read Button */}
      <View style={styles.topHeaderRow}>
        <View>
          <Text style={styles.sectionTitle}>Notifications & Alerts</Text>
          <Text style={styles.sectionSub}>
            {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? "s" : ""}` : "All alerts up to date"}
          </Text>
        </View>

        {unreadCount > 0 && onMarkAllRead && (
          <TouchableOpacity
            style={styles.markAllBtn}
            onPress={onMarkAllRead}
            activeOpacity={0.8}
          >
            <CheckCheck color={colors.primary.DEFAULT} size={14} />
            <Text style={styles.markAllBtnText}>Mark All Read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter Chips */}
      <View style={styles.filterChipsRow}>
        <TouchableOpacity
          style={[styles.filterChip, activeFilter === "all" && styles.filterChipActive]}
          onPress={() => setActiveFilter("all")}
          activeOpacity={0.8}
        >
          <Text style={[styles.filterChipText, activeFilter === "all" && styles.filterChipTextActive]}>
            All ({notifications.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, activeFilter === "unread" && styles.filterChipActive]}
          onPress={() => setActiveFilter("unread")}
          activeOpacity={0.8}
        >
          <Text style={[styles.filterChipText, activeFilter === "unread" && styles.filterChipTextActive]}>
            Unread ({unreadCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, activeFilter === "offers" && styles.filterChipActive]}
          onPress={() => setActiveFilter("offers")}
          activeOpacity={0.8}
        >
          <Text style={[styles.filterChipText, activeFilter === "offers" && styles.filterChipTextActive]}>
            Offers ({offerCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterChip, activeFilter === "projects" && styles.filterChipActive]}
          onPress={() => setActiveFilter("projects")}
          activeOpacity={0.8}
        >
          <Text style={[styles.filterChipText, activeFilter === "projects" && styles.filterChipTextActive]}>
            Projects ({projectCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Notification List */}
      {filteredNotifications.length === 0 ? (
        <View style={styles.emptyCard}>
          <Bell color={colors.neutral.gray500} size={36} />
          <Text style={styles.emptyTitle}>No Notifications</Text>
          <Text style={styles.emptySubtitle}>
            {activeFilter === "unread"
              ? "You have read all of your recent alerts!"
              : "New order updates, booking alerts, and offers will show here."}
          </Text>
        </View>
      ) : (
        filteredNotifications.map((item) => {
          const isOffer = isOfferNotification(item);
          const isExpired = item.offerExpiresAt && new Date(item.offerExpiresAt) < new Date();
          const canActOnOffer =
            isOffer &&
            item.offerStatus?.toLowerCase() === "pending" &&
            !isExpired &&
            Boolean(item.offerId);

          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.notificationCard, !item.isRead && styles.unreadNotificationCard]}
              onPress={() => {
                if (!item.isRead) {
                  onMarkRead(item.id);
                }
                onNotificationPress?.(item);
              }}
              activeOpacity={0.85}
            >
              <View style={styles.headerRow}>
                <View style={styles.titleRow}>
                  <View
                    style={[
                      styles.iconCircle,
                      !item.isRead ? styles.iconCircleUnread : styles.iconCircleRead,
                    ]}
                  >
                    {getNotificationIcon(item)}
                  </View>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                </View>
                <Text style={styles.timeText}>{formatDateTime(item.createdAt)}</Text>
              </View>

              <Text style={styles.messageText}>{item.message}</Text>

              {/* Actionable Custom Offer Details */}
              {isOffer && item.offerAmount ? (
                <View style={styles.offerBox}>
                  <View style={styles.offerAmountRow}>
                    <Text style={styles.offerAmountLabel}>Offer Amount:</Text>
                    <Text style={styles.offerAmountValue}>{formatNaira(item.offerAmount)}</Text>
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
                  <Text style={styles.unreadLabel}>Tap to view and mark as read</Text>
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
  topHeaderRow: {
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
  sectionSub: {
    fontSize: 11,
    color: colors.neutral.gray500,
    marginTop: 1,
  },
  markAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#a7f3d0",
  },
  markAllBtnText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  filterChipsRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 14,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
  },
  filterChipActive: {
    backgroundColor: colors.secondary.DEFAULT,
    borderColor: colors.secondary.DEFAULT,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.neutral.gray700,
  },
  filterChipTextActive: {
    color: colors.neutral.white,
    fontWeight: "bold",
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
    flex: 1,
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
    lineHeight: 18,
  },
});
