import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "@bravework/theme";
import { Gift, Plus, CheckCircle, XCircle, Edit, Trash2, Clock } from "lucide-react-native";
import { CustomOffer } from "../../types/dashboard";
import { formatNaira, formatDate, getStatusStyle, getStatusLabel } from "../../utils/formatters";

interface CustomOffersSectionProps {
  offers: CustomOffer[];
  isAdmin?: boolean;
  onCreateOffer?: () => void;
  onEditOffer?: (offer: CustomOffer) => void;
  onDeleteOffer?: (offerId: string) => void;
  onAcceptOffer: (offerId: string) => void;
  onRejectOffer: (offer: CustomOffer) => void;
}

export default function CustomOffersSection({
  offers,
  isAdmin = false,
  onCreateOffer,
  onEditOffer,
  onDeleteOffer,
  onAcceptOffer,
  onRejectOffer,
}: CustomOffersSectionProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Custom Offers ({offers.length})</Text>
        {isAdmin && onCreateOffer && (
          <TouchableOpacity style={styles.createButton} onPress={onCreateOffer} activeOpacity={0.8}>
            <Plus color={colors.neutral.white} size={16} />
            <Text style={styles.createButtonText}>New Offer</Text>
          </TouchableOpacity>
        )}
      </View>

      {offers.length === 0 ? (
        <View style={styles.emptyCard}>
          <Gift color={colors.neutral.gray500} size={36} />
          <Text style={styles.emptyTitle}>No Custom Offers</Text>
          <Text style={styles.emptySubtitle}>
            {isAdmin
              ? "Create tailored package offers or special discount proposals for your project clients."
              : "You do not have any pending custom offers. When our studio directors send a tailored proposal for your project, it will appear here for your review and acceptance."}
          </Text>
          {isAdmin && onCreateOffer && (
            <TouchableOpacity style={styles.emptyCreateBtn} onPress={onCreateOffer}>
              <Text style={styles.emptyCreateBtnText}>Create Custom Offer</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        offers.map((offer) => {
          const statusStyle = getStatusStyle(offer.status);
          const isPending = offer.status?.toLowerCase() === "pending";
          const isExpired =
            offer.expiresAt && new Date(offer.expiresAt) < new Date() && isPending;

          return (
            <View key={offer.id} style={styles.offerCard}>
              <View style={styles.cardTopRow}>
                <View style={styles.offerIdCol}>
                  <Text style={styles.offerIdText}>Offer #{offer.id}</Text>
                  {offer.orderId ? (
                    <Text style={styles.orderIdSub}>For Order #{offer.orderId}</Text>
                  ) : null}
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusStyle.bg, borderColor: statusStyle.border },
                  ]}
                >
                  <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>
                    {isExpired ? "Expired" : getStatusLabel(offer.status)}
                  </Text>
                </View>
              </View>

              <View style={styles.amountBox}>
                <Text style={styles.amountLabel}>Offer Amount</Text>
                <Text style={styles.amountValue}>{formatNaira(offer.offerAmount)}</Text>
              </View>

              <Text style={styles.descText} numberOfLines={3}>
                {offer.description}
              </Text>

              {offer.expiresAt ? (
                <View style={styles.metaRow}>
                  <Clock color={colors.neutral.gray500} size={13} />
                  <Text style={styles.metaText}>
                    Expires: {formatDate(offer.expiresAt)}
                  </Text>
                </View>
              ) : null}

              {offer.rejectionReason ? (
                <View style={styles.rejectionBox}>
                  <Text style={styles.rejectionLabel}>Rejection Reason:</Text>
                  <Text style={styles.rejectionText}>{offer.rejectionReason}</Text>
                </View>
              ) : null}

              {/* Action Buttons */}
              <View style={styles.cardActionsRow}>
                {isPending && !isExpired ? (
                  <>
                    <TouchableOpacity
                      style={styles.acceptButton}
                      onPress={() => onAcceptOffer(String(offer.id))}
                    >
                      <CheckCircle color={colors.neutral.white} size={15} />
                      <Text style={styles.acceptButtonText}>Accept Offer</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.rejectButton}
                      onPress={() => onRejectOffer(offer)}
                    >
                      <XCircle color={colors.status.danger} size={15} />
                      <Text style={styles.rejectButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </>
                ) : null}

                {isAdmin && (
                  <View style={styles.secondaryActionsGroup}>
                    {onEditOffer && (
                      <TouchableOpacity
                        style={styles.iconActionBtn}
                        onPress={() => onEditOffer(offer)}
                      >
                        <Edit color={colors.secondary.DEFAULT} size={16} />
                      </TouchableOpacity>
                    )}
                    {onDeleteOffer && (
                      <TouchableOpacity
                        style={styles.iconActionBtn}
                        onPress={() => onDeleteOffer(String(offer.id))}
                      >
                        <Trash2 color={colors.status.danger} size={16} />
                      </TouchableOpacity>
                    )}
                  </View>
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
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 4,
  },
  createButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  offerCard: {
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
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  offerIdCol: {
    flex: 1,
  },
  offerIdText: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  orderIdSub: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  amountBox: {
    backgroundColor: "#f0fdf4",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  amountLabel: {
    fontSize: 10,
    color: "#15803d",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  amountValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
    marginTop: 2,
  },
  descText: {
    fontSize: 13,
    color: colors.neutral.gray700,
    lineHeight: 18,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  metaText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  rejectionBox: {
    backgroundColor: "#fef2f2",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
    marginBottom: 12,
  },
  rejectionLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#991b1b",
    marginBottom: 2,
  },
  rejectionText: {
    fontSize: 12,
    color: "#b91c1c",
    fontStyle: "italic",
  },
  cardActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
    gap: 8,
  },
  acceptButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  acceptButtonText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  rejectButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fee2e2",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  rejectButtonText: {
    color: colors.status.danger,
    fontWeight: "bold",
    fontSize: 12,
  },
  secondaryActionsGroup: {
    flexDirection: "row",
    gap: 8,
    marginLeft: "auto",
  },
  iconActionBtn: {
    width: 34,
    height: 34,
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
  emptyCreateBtn: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  emptyCreateBtnText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 13,
  },
});
