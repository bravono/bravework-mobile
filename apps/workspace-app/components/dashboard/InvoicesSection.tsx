import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from "react-native";
import { colors } from "@bravework/theme";
import { FileText, Calendar, CheckCircle, ExternalLink, CreditCard } from "lucide-react-native";
import { Invoice } from "../../types/dashboard";
import { formatNaira, formatDate, getStatusStyle, getStatusLabel } from "../../utils/formatters";

interface InvoicesSectionProps {
  invoices: Invoice[];
  onMarkPaid: (invoiceId: string) => Promise<void>;
  onPayInvoice?: (invoice: Invoice) => void;
}

export default function InvoicesSection({ invoices, onMarkPaid, onPayInvoice }: InvoicesSectionProps) {
  const handleOpenLink = (url?: string) => {
    if (url) {
      Linking.openURL(url).catch(() => {
        Alert.alert("Error", "Could not open the invoice link.");
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Invoices & Billing ({invoices.length})</Text>

      {invoices.length === 0 ? (
        <View style={styles.emptyCard}>
          <FileText color={colors.neutral.gray500} size={36} />
          <Text style={styles.emptyTitle}>No Invoices Issued</Text>
          <Text style={styles.emptySubtitle}>
            Completed project invoices and billing statements will be displayed here.
          </Text>
        </View>
      ) : (
        invoices.map((invoice) => {
          const statusStyle = getStatusStyle(invoice.status);
          const isPaid = invoice.status?.toLowerCase() === "paid";
          return (
            <View key={invoice.id} style={styles.invoiceCard}>
              <View style={styles.headerRow}>
                <View style={styles.invoiceIdCol}>
                  <Text style={styles.invoiceIdText}>Invoice #{invoice.id}</Text>
                  {invoice.orderId ? (
                    <Text style={styles.orderIdSub}>Order ID: #{invoice.orderId}</Text>
                  ) : null}
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusStyle.bg, borderColor: statusStyle.border },
                  ]}
                >
                  <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>
                    {getStatusLabel(invoice.status)}
                  </Text>
                </View>
              </View>

              <View style={styles.amountsRow}>
                <View>
                  <Text style={styles.amountLabel}>Total Amount</Text>
                  <Text style={styles.amountValue}>{formatNaira(invoice.amount)}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.amountLabel}>Amount Paid</Text>
                  <Text style={[styles.amountValue, { color: colors.primary.DEFAULT }]}>
                    {formatNaira(invoice.amountPaid)}
                  </Text>
                </View>
              </View>

              <View style={styles.datesRow}>
                <View style={styles.dateCol}>
                  <Calendar color={colors.neutral.gray500} size={13} />
                  <Text style={styles.dateText}>Issued: {formatDate(invoice.issueDate)}</Text>
                </View>
                <View style={styles.dateCol}>
                  <Calendar color={colors.neutral.gray500} size={13} />
                  <Text style={styles.dateText}>Due: {formatDate(invoice.dueDate)}</Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                {!isPaid && onPayInvoice ? (
                  <TouchableOpacity
                    style={styles.payNowButton}
                    onPress={() => onPayInvoice(invoice)}
                  >
                    <CreditCard color={colors.neutral.white} size={14} />
                    <Text style={styles.payNowText}>Pay Invoice</Text>
                  </TouchableOpacity>
                ) : null}

                {!isPaid && (
                  <TouchableOpacity
                    style={styles.markPaidButton}
                    onPress={() => onMarkPaid(String(invoice.id))}
                  >
                    <CheckCircle color={colors.neutral.white} size={14} />
                    <Text style={styles.markPaidText}>Mark Paid</Text>
                  </TouchableOpacity>
                )}
                {invoice.paymentLink ? (
                  <TouchableOpacity
                    style={styles.linkButton}
                    onPress={() => handleOpenLink(invoice.paymentLink)}
                  >
                    <ExternalLink color={colors.secondary.DEFAULT} size={14} />
                    <Text style={styles.linkButtonText}>Payment Link</Text>
                  </TouchableOpacity>
                ) : null}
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 12,
  },
  invoiceCard: {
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  invoiceIdCol: {
    flex: 1,
  },
  invoiceIdText: {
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
  amountsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: colors.neutral.gray50,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  amountLabel: {
    fontSize: 11,
    color: colors.neutral.gray500,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  amountValue: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  datesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  dateCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dateText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
  },
  payNowButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  payNowText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  markPaidButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  markPaidText: {
    color: colors.neutral.white,
    fontWeight: "bold",
    fontSize: 12,
  },
  linkButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.neutral.gray100,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  linkButtonText: {
    color: colors.secondary.DEFAULT,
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
  },
});
