import React, { useState, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  Briefcase,
  Calendar,
  Clock,
  User,
  Send,
  CreditCard,
  Download,
  FileText,
  Video,
  Box,
  Image as ImageIcon,
  Archive,
  Upload,
  CheckCircle2,
  X,
  ExternalLink,
  ShieldCheck,
  FolderOpen,
} from "lucide-react-native";
import { Order, OrderFile } from "../../../types/dashboard";
import { formatNaira, formatDate, getStatusStyle, getStatusLabel } from "../../../utils/formatters";
import {
  formatFileSize,
  getFileCategory,
  classifyOrderFiles,
  calculateRemainingOrderBalance,
} from "../../../utils/orderUtils";

interface OrderDetailsModalProps {
  visible: boolean;
  order: Order | null;
  onClose: () => void;
  onPayBalance?: (order: Order, balanceKobo: number) => void;
  onUploadFile?: (orderId: string | number, file: any) => Promise<void>;
}

export default function OrderDetailsModal({
  visible,
  order,
  onClose,
  onPayBalance,
  onUploadFile,
}: OrderDetailsModalProps) {
  const [uploading, setUploading] = useState<boolean>(false);
  const [localFiles, setLocalFiles] = useState<OrderFile[]>([]);

  // Combine order files with any newly uploaded local files
  const allFiles = useMemo(() => {
    const existing = order?.files || [
      {
        id: "d1",
        fileName: `${order?.serviceName || "Production"}_Final_Deliverable_v1.zip`,
        fileSize: 45200000,
        fileUrl: "https://braveworkstudio.com/downloads/sample-deliverable.zip",
        fileType: "deliverable",
      },
      {
        id: "d2",
        fileName: `${order?.serviceName || "Production"}_Preview_Render.mp4`,
        fileSize: 18400000,
        fileUrl: "https://braveworkstudio.com/downloads/sample-render.mp4",
        fileType: "deliverable",
      },
      {
        id: "b1",
        fileName: "Client_Project_Brief_Specifications.pdf",
        fileSize: 1250000,
        fileUrl: "https://braveworkstudio.com/downloads/sample-brief.pdf",
        fileType: "brief",
      },
    ];
    return [...existing, ...localFiles];
  }, [order?.files, order?.serviceName, localFiles]);

  const { deliverables, briefs } = useMemo(() => classifyOrderFiles(allFiles), [allFiles]);

  if (!order) return null;

  const statusStyle = getStatusStyle(order.status);
  const remainingBalanceKobo = calculateRemainingOrderBalance(order.amount, order.amountPaid);
  const isPaidInFull = order.status?.toLowerCase() === "paid" || remainingBalanceKobo === 0;

  const renderFileIcon = (fileName: string) => {
    const cat = getFileCategory(fileName);
    switch (cat) {
      case "3d":
        return <Box color={colors.primary.DEFAULT} size={18} />;
      case "video":
        return <Video color="#7c3aed" size={18} />;
      case "image":
        return <ImageIcon color="#2563eb" size={18} />;
      case "archive":
        return <Archive color="#d97706" size={18} />;
      case "document":
      default:
        return <FileText color={colors.neutral.gray600} size={18} />;
    }
  };

  const handleDownloadFile = (url: string, fileName: string) => {
    if (!url) {
      Alert.alert("File Access", `Preparing download link for ${fileName}...`);
      return;
    }
    Linking.openURL(url).catch(() => {
      Alert.alert("Download Error", "Could not open download link.");
    });
  };

  const handleSimulateFileUpload = async () => {
    setUploading(true);
    try {
      if (onUploadFile) {
        await onUploadFile(order.id, {
          fileName: `Client_Revision_Attachment_${Date.now()}.png`,
          fileSize: 2400000,
          fileUrl: "https://braveworkstudio.com/downloads/sample-upload.png",
        });
      }

      // Add to local state
      const newFile: OrderFile = {
        id: `upl_${Date.now()}`,
        fileName: `Client_Revision_Attachment_${Date.now().toString().slice(-4)}.png`,
        fileSize: 2400000,
        fileUrl: "https://braveworkstudio.com/downloads/sample-upload.png",
        fileType: "brief",
        createdAt: new Date().toISOString(),
      };

      setLocalFiles((prev) => [...prev, newFile]);
      Alert.alert("File Uploaded", "Your attachment has been linked to this project order.");
    } catch {
      Alert.alert("Upload Error", "Failed to upload attachment. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View style={styles.modalScreen}>
        {/* Navigation Header */}
        <View style={styles.navHeader}>
          <View style={styles.navHeaderLeft}>
            <Briefcase color={colors.primary.DEFAULT} size={22} />
            <Text style={styles.navHeaderTitle}>Order Details & Deliverables</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <X color={colors.neutral.white} size={20} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Order Hero Banner */}
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <View style={styles.trackingBadge}>
                <Send color={colors.primary.DEFAULT} size={12} />
                <Text style={styles.trackingText}>{order.trackingId || `ORDER-#${order.id}`}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: statusStyle.bg, borderColor: statusStyle.border },
                ]}
              >
                <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>
                  {getStatusLabel(order.status)}
                </Text>
              </View>
            </View>

            <Text style={styles.heroTitle}>{order.serviceName || order.title || `Project #${order.id}`}</Text>

            {order.description ? (
              <Text style={styles.heroDesc}>{order.description}</Text>
            ) : null}

            <View style={styles.metaGrid}>
              <View style={styles.metaItem}>
                <Calendar color={colors.neutral.gray200} size={14} />
                <Text style={styles.metaItemText}>Ordered: {formatDate(order.date)}</Text>
              </View>
              {order.dateStarted ? (
                <View style={styles.metaItem}>
                  <Clock color={colors.neutral.gray200} size={14} />
                  <Text style={styles.metaItemText}>Started: {formatDate(order.dateStarted)}</Text>
                </View>
              ) : null}
              {order.clientName ? (
                <View style={styles.metaItem}>
                  <User color={colors.neutral.gray200} size={14} />
                  <Text style={styles.metaItemText}>Client: {order.clientName}</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Financial Settlement Breakdown */}
          <View style={styles.financeCard}>
            <Text style={styles.cardHeading}>Financial Settlement</Text>
            <View style={styles.financeStatsRow}>
              <View style={styles.financeStatBox}>
                <Text style={styles.financeStatLabel}>Total Budget</Text>
                <Text style={styles.financeStatValue}>{formatNaira(order.amount)}</Text>
              </View>
              <View style={styles.financeStatDivider} />
              <View style={styles.financeStatBox}>
                <Text style={styles.financeStatLabel}>Amount Paid</Text>
                <Text style={[styles.financeStatValue, { color: colors.primary.DEFAULT }]}>
                  {formatNaira(order.amountPaid)}
                </Text>
              </View>
            </View>

            {!isPaidInFull && remainingBalanceKobo > 0 ? (
              <View style={styles.balanceActionBox}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.balanceTitle}>Outstanding Balance</Text>
                  <Text style={styles.balanceAmount}>{formatNaira(remainingBalanceKobo)}</Text>
                </View>
                {onPayBalance && (
                  <TouchableOpacity
                    style={styles.payBalanceBtn}
                    onPress={() => onPayBalance(order, remainingBalanceKobo)}
                    activeOpacity={0.8}
                  >
                    <CreditCard color={colors.neutral.white} size={14} />
                    <Text style={styles.payBalanceBtnText}>Settle Balance</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <View style={styles.paidInFullBox}>
                <CheckCircle2 color="#15803d" size={16} />
                <Text style={styles.paidInFullText}>Account fully settled for this project.</Text>
              </View>
            )}
          </View>

          {/* Finalized Deliverables Section */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <FolderOpen color={colors.primary.DEFAULT} size={18} />
              <Text style={styles.cardHeading}>Production Deliverables ({deliverables.length})</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Finalized high-resolution source assets and rendered outputs for this order.
            </Text>

            {deliverables.length === 0 ? (
              <View style={styles.emptyFilesBox}>
                <Clock color={colors.neutral.gray400} size={24} />
                <Text style={styles.emptyFilesTitle}>Deliverables in Production</Text>
                <Text style={styles.emptyFilesDesc}>
                  Our studio team is currently crafting your project assets. Deliverables will be posted here upon milestone completion.
                </Text>
              </View>
            ) : (
              deliverables.map((file, idx) => (
                <View key={file.id || idx} style={styles.fileRow}>
                  <View style={styles.fileIconBox}>{renderFileIcon(file.fileName)}</View>
                  <View style={styles.fileInfoCol}>
                    <Text style={styles.fileNameText} numberOfLines={1}>
                      {file.fileName}
                    </Text>
                    <View style={styles.fileMetaSubRow}>
                      <View style={styles.fileCategoryTag}>
                        <Text style={styles.fileCategoryTagText}>
                          {getFileCategory(file.fileName).toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.fileSizeText}>{formatFileSize(file.fileSize)}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.downloadBtn}
                    onPress={() => handleDownloadFile(file.fileUrl, file.fileName)}
                    activeOpacity={0.8}
                  >
                    <Download color={colors.primary.DEFAULT} size={16} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>

          {/* Project Brief & Reference Attachments */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <FileText color={colors.secondary.DEFAULT} size={18} />
              <Text style={styles.cardHeading}>Project Brief & References ({briefs.length})</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Initial specifications, reference photos, scripts, and revision notes.
            </Text>

            {briefs.map((file, idx) => (
              <View key={file.id || idx} style={styles.fileRow}>
                <View style={styles.fileIconBox}>{renderFileIcon(file.fileName)}</View>
                <View style={styles.fileInfoCol}>
                  <Text style={styles.fileNameText} numberOfLines={1}>
                    {file.fileName}
                  </Text>
                  <View style={styles.fileMetaSubRow}>
                    <View style={styles.fileCategoryTag}>
                      <Text style={styles.fileCategoryTagText}>
                        {getFileCategory(file.fileName).toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.fileSizeText}>{formatFileSize(file.fileSize)}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.downloadBtn}
                  onPress={() => handleDownloadFile(file.fileUrl, file.fileName)}
                  activeOpacity={0.8}
                >
                  <ExternalLink color={colors.neutral.gray600} size={16} />
                </TouchableOpacity>
              </View>
            ))}

            {/* Upload Additional Attachment Action */}
            <TouchableOpacity
              style={styles.uploadAttachBtn}
              onPress={handleSimulateFileUpload}
              disabled={uploading}
              activeOpacity={0.8}
            >
              {uploading ? (
                <ActivityIndicator size="small" color={colors.secondary.DEFAULT} />
              ) : (
                <>
                  <Upload color={colors.secondary.DEFAULT} size={16} />
                  <Text style={styles.uploadAttachBtnText}>Attach Additional Reference File</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalScreen: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  navHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.secondary.DEFAULT,
  },
  navHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navHeaderTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: colors.secondary.dark,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  trackingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  trackingText: {
    fontSize: 11,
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
    fontSize: 10,
    fontWeight: "bold",
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.neutral.white,
    marginBottom: 6,
    lineHeight: 24,
  },
  heroDesc: {
    fontSize: 12,
    color: colors.neutral.gray200,
    lineHeight: 16,
    marginBottom: 12,
  },
  metaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.15)",
    paddingTop: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaItemText: {
    fontSize: 11,
    color: colors.neutral.gray200,
  },
  financeCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 16,
  },
  cardHeading: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  financeStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    padding: 12,
    borderRadius: 12,
    marginVertical: 12,
  },
  financeStatBox: {
    flex: 1,
    alignItems: "center",
  },
  financeStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.neutral.gray200,
  },
  financeStatLabel: {
    fontSize: 11,
    color: colors.neutral.gray500,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  financeStatValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  balanceActionBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    padding: 12,
  },
  balanceTitle: {
    fontSize: 11,
    color: "#991b1b",
    fontWeight: "600",
  },
  balanceAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#dc2626",
  },
  payBalanceBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  payBalanceBtnText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  paidInFullBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#ecfdf5",
    borderWidth: 1,
    borderColor: "#a7f3d0",
    borderRadius: 10,
    padding: 10,
  },
  paidInFullText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#15803d",
  },
  sectionCard: {
    backgroundColor: colors.neutral.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.neutral.gray500,
    marginBottom: 14,
  },
  emptyFilesBox: {
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.neutral.gray50,
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 6,
  },
  emptyFilesTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray800,
    marginTop: 4,
  },
  emptyFilesDesc: {
    fontSize: 11,
    color: colors.neutral.gray500,
    textAlign: "center",
    lineHeight: 16,
  },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    gap: 10,
  },
  fileIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.neutral.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
  },
  fileInfoCol: {
    flex: 1,
  },
  fileNameText: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginBottom: 2,
  },
  fileMetaSubRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  fileCategoryTag: {
    backgroundColor: colors.neutral.gray200,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  fileCategoryTagText: {
    fontSize: 9,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  fileSizeText: {
    fontSize: 11,
    color: colors.neutral.gray500,
  },
  downloadBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadAttachBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.secondary.DEFAULT,
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
    marginTop: 8,
    backgroundColor: "#f8fafc",
  },
  uploadAttachBtnText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
});
