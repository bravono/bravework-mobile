import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { colors } from "@bravework/theme";
import { Briefcase, Calendar, CheckCircle2, Clock } from "lucide-react-native";
import { Order } from "../../types/dashboard";
import { formatNaira, formatDate, getStatusStyle, getStatusLabel } from "../../utils/formatters";

interface OrdersSectionProps {
  orders: Order[];
  onOrderPress?: (order: Order) => void;
}

export default function OrdersSection({ orders, onOrderPress }: OrdersSectionProps) {
  const activeProjects = orders.filter(
    (o) => o.status === "partially_paid" || o.status === "in_progress" || o.status === "pending"
  );

  return (
    <View style={styles.container}>
      {/* Active Projects Showcase */}
      {activeProjects.length > 0 && (
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Active Projects ({activeProjects.length})</Text>
          {activeProjects.map((project) => {
            const statusStyle = getStatusStyle(project.status);
            return (
              <TouchableOpacity
                key={project.id}
                style={styles.projectCard}
                onPress={() => onOrderPress?.(project)}
                activeOpacity={0.8}
              >
                <View style={styles.projectHeaderRow}>
                  <Text style={styles.projectTitle} numberOfLines={1}>
                    {project.serviceName || project.title || `Project #${project.id}`}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: statusStyle.bg, borderColor: statusStyle.border },
                    ]}
                  >
                    <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>
                      {getStatusLabel(project.status)}
                    </Text>
                  </View>
                </View>

                {project.clientName ? (
                  <Text style={styles.clientText}>Client: {project.clientName}</Text>
                ) : null}

                {project.description ? (
                  <Text style={styles.descText} numberOfLines={2}>
                    {project.description}
                  </Text>
                ) : null}

                <View style={styles.projectFooterRow}>
                  <View style={styles.dateCol}>
                    <Clock color={colors.neutral.gray500} size={14} />
                    <Text style={styles.dateText}>
                      Started: {formatDate(project.dateStarted || project.date)}
                    </Text>
                  </View>
                  <Text style={styles.priceText}>{formatNaira(project.amount)}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* All Orders List */}
      <View style={styles.sectionBlock}>
        <Text style={styles.sectionTitle}>All Orders ({orders.length})</Text>

        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Briefcase color={colors.neutral.gray500} size={36} />
            <Text style={styles.emptyTitle}>No Orders Yet</Text>
            <Text style={styles.emptySubtitle}>
              Your studio commission requests and orders will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.ordersListCard}>
            {orders.map((order, index) => {
              const statusStyle = getStatusStyle(order.status);
              const isLast = index === orders.length - 1;
              return (
                <TouchableOpacity
                  key={order.id}
                  style={[styles.orderRow, !isLast && styles.orderRowBorder]}
                  onPress={() => onOrderPress?.(order)}
                  activeOpacity={0.7}
                >
                  <View style={styles.orderLeftCol}>
                    <Text style={styles.orderServiceText} numberOfLines={1}>
                      {order.serviceName || order.title || `Order #${order.id}`}
                    </Text>
                    <View style={styles.orderMetaSubRow}>
                      <Text style={styles.orderIdBadge}>#{order.id}</Text>
                      <Text style={styles.orderDateText}>{formatDate(order.date)}</Text>
                    </View>
                  </View>

                  <View style={styles.orderRightCol}>
                    <Text style={styles.orderAmountText}>{formatNaira(order.amount)}</Text>
                    <View
                      style={[
                        styles.orderStatusBadge,
                        { backgroundColor: statusStyle.bg, borderColor: statusStyle.border },
                      ]}
                    >
                      <Text style={[styles.orderStatusBadgeText, { color: statusStyle.text }]}>
                        {getStatusLabel(order.status)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  sectionBlock: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 12,
  },
  projectCard: {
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
  projectHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  projectTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    flex: 1,
    marginRight: 8,
  },
  clientText: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 4,
  },
  descText: {
    fontSize: 13,
    color: colors.neutral.gray700,
    lineHeight: 18,
    marginBottom: 12,
  },
  projectFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray100,
    paddingTop: 10,
  },
  dateCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: colors.neutral.gray500,
  },
  priceText: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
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
  ordersListCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    overflow: "hidden",
  },
  orderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
  },
  orderRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray100,
  },
  orderLeftCol: {
    flex: 1,
    marginRight: 10,
  },
  orderServiceText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  orderMetaSubRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  orderIdBadge: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
    backgroundColor: colors.neutral.gray100,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  orderDateText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  orderRightCol: {
    alignItems: "flex-end",
  },
  orderAmountText: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 4,
  },
  orderStatusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  orderStatusBadgeText: {
    fontSize: 10,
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
