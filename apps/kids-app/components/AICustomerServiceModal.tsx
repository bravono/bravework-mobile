import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  type ScrollViewInstance,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Linking,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  Sparkles,
  X,
  Send,
  RefreshCw,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Mail,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../context/auth";
import { ServiceRecommendation, ChatMessage } from "@bravework/api-client";


interface AICustomerServiceModalProps {
  visible: boolean;
  onClose: () => void;
}

const STARTER_PROMPTS = [
  "What services does Bravework Studio provide?",
  "Recommend the best service for my project",
  "How can I enroll in Bravework Academy?",
  "How does PC and workstation rental work?",
];

export default function AICustomerServiceModal({
  visible,
  onClose,
}: AICustomerServiceModalProps) {
  const router = useRouter();
  const { user, apiClient } = useAuth();

  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [followUpEmail, setFollowUpEmail] = useState<string>("");
  const [emailSubmitted, setEmailSubmitted] = useState<boolean>(false);
  const [submittingEmail, setSubmittingEmail] = useState<boolean>(false);

  const scrollViewRef = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    if (visible && messages.length === 0) {
      initializeGreeting();
    }
  }, [visible, messages.length]);

  useEffect(() => {
    if (user?.email && !followUpEmail) {
      setFollowUpEmail(user.email);
    }
  }, [user, followUpEmail]);

  const initializeGreeting = () => {
    setMessages([
      {
        id: "initial-greeting",
        sender: "assistant",
        content:
          "Welcome to Bravework Studio! I am your AI assistant. I can recommend services for your project, answer questions about Academy courses, software development, 3D animation, and hardware rentals. How can I help you today?",
      },
    ]);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      content: text,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputText("");
    setLoading(true);

    try {
      const res = await apiClient.sendChatMessage({
        sessionId: sessionId || undefined,
        message: text,
        userEmail: followUpEmail || user?.email || undefined,
        userName: user?.fullName || undefined,
      });

      if (res.sessionId && res.sessionId !== sessionId) {
        setSessionId(res.sessionId);
      }

      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "assistant",
        content: res.reply,
        suggested_services: res.recommendations,
        is_escalated: res.isEscalated,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "assistant",
          content:
            "I apologize, but I could not reach the server right now. Please verify your connection and try again.",
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const handleResetConversation = () => {
    setSessionId("");
    setEmailSubmitted(false);
    initializeGreeting();
  };

  const handleNavigateRecommendation = (rec: ServiceRecommendation) => {
    onClose();

    if (rec.actionUrl.toLowerCase().startsWith("http")) {
      Linking.openURL(rec.actionUrl).catch(() => {});
      return;
    }

    const target = (rec.actionUrl || "").toLowerCase();
    const targetRoute =
      target.includes("academy") || target.includes("course") || target.includes("learn")
        ? "/(tabs)/learn"
        : target.includes("rental") || target.includes("hardware")
        ? "/(tabs)/rentals"
        : "/(tabs)/hub";
    router.push(targetRoute as any);
  };

  const handleEmailSubmit = async () => {
    if (!followUpEmail.trim() || !sessionId || submittingEmail) return;

    setSubmittingEmail(true);
    try {
      await apiClient.sendChatMessage({
        sessionId,
        message: `Visitor follow-up email provided: ${followUpEmail.trim()}`,
        userEmail: followUpEmail.trim(),
      });
      setEmailSubmitted(true);
    } catch {
      // Ignore submission error
    } finally {
      setSubmittingEmail(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.container}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconWrapper}>
                <Sparkles size={20} color={colors.tertiary.DEFAULT} />
              </View>
              <View>
                <Text style={styles.headerTitle}>Bravework AI Support</Text>
                <View style={styles.statusRow}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>Online & Verified</Text>
                </View>
              </View>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={handleResetConversation}
                style={styles.headerButton}
                accessibilityLabel="Reset conversation"
              >
                <RefreshCw size={18} color={colors.neutral.gray400} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onClose}
                style={styles.headerButton}
                accessibilityLabel="Close modal"
              >
                <X size={22} color={colors.neutral.white} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Conversation Feed */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.feed}
            contentContainerStyle={styles.feedContent}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.messageWrapper,
                    isUser ? styles.userMessageWrapper : styles.botMessageWrapper,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      isUser ? styles.userBubble : styles.botBubble,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        isUser ? styles.userMessageText : styles.botMessageText,
                      ]}
                    >
                      {msg.content}
                    </Text>

                    {/* Escalation Notification Card */}
                    {msg.is_escalated && (
                      <View style={styles.escalationCard}>
                        <View style={styles.escalationHeader}>
                          <AlertCircle size={16} color={colors.tertiary.DEFAULT} />
                          <Text style={styles.escalationTitle}>
                            Query Logged for Admin Review
                          </Text>
                        </View>
                        <Text style={styles.escalationBody}>
                          Our team has received this question and will provide verified guidance.
                        </Text>

                        {!emailSubmitted ? (
                          <View style={styles.emailForm}>
                            <TextInput
                              style={styles.emailInput}
                              value={followUpEmail}
                              onChangeText={setFollowUpEmail}
                              placeholder="Enter your email for follow-up"
                              placeholderTextColor={colors.neutral.gray500}
                              keyboardType="email-address"
                              autoCapitalize="none"
                            />
                            <TouchableOpacity
                              style={styles.emailSubmitButton}
                              onPress={handleEmailSubmit}
                              disabled={submittingEmail || !followUpEmail.trim()}
                            >
                              {submittingEmail ? (
                                <ActivityIndicator size="small" color={colors.neutral.white} />
                              ) : (
                                <View style={styles.emailSubmitInner}>
                                  <Mail size={12} color={colors.neutral.white} />
                                  <Text style={styles.emailSubmitText}>Save</Text>
                                </View>
                              )}
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <View style={styles.emailConfirmed}>
                            <CheckCircle2 size={14} color={colors.primary.DEFAULT} />
                            <Text style={styles.emailConfirmedText}>
                              Email recorded for response.
                            </Text>
                          </View>
                        )}
                      </View>
                    )}

                    {/* Recommended Service Cards */}
                    {msg.suggested_services && msg.suggested_services.length > 0 && (
                      <View style={styles.recommendationsContainer}>
                        <Text style={styles.recommendationsHeader}>
                          RECOMMENDED SERVICES
                        </Text>
                        {msg.suggested_services.map((rec) => (
                          <View key={rec.id} style={styles.recommendationCard}>
                            <View style={styles.recHeaderRow}>
                              <Text style={styles.recTitle}>{rec.title}</Text>
                              <View style={styles.recCategoryBadge}>
                                <Text style={styles.recCategoryText}>{rec.category}</Text>
                              </View>
                            </View>
                            <Text style={styles.recDescription}>{rec.description}</Text>
                            <TouchableOpacity
                              style={styles.recActionButton}
                              onPress={() => handleNavigateRecommendation(rec)}
                            >
                              <Text style={styles.recActionText}>{rec.actionLabel}</Text>
                              <ArrowRight size={14} color={colors.primary.DEFAULT} />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              );
            })}

            {/* Typing Indicator */}
            {loading && (
              <View style={[styles.messageWrapper, styles.botMessageWrapper]}>
                <View style={[styles.messageBubble, styles.botBubble, styles.loadingBubble]}>
                  <ActivityIndicator size="small" color={colors.tertiary.DEFAULT} />
                  <Text style={styles.loadingText}>Bravework AI is typing...</Text>
                </View>
              </View>
            )}

            {/* Starter Quick Actions when only greeting */}
            {messages.length === 1 && !loading && (
              <View style={styles.startersContainer}>
                <View style={styles.startersHeader}>
                  <HelpCircle size={14} color={colors.tertiary.DEFAULT} />
                  <Text style={styles.startersHeaderText}>Suggested Questions</Text>
                </View>
                {STARTER_PROMPTS.map((prompt, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.starterButton}
                    onPress={() => handleSendMessage(prompt)}
                  >
                    <Text style={styles.starterButtonText}>{prompt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Input Bar */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Ask about 3D, software, courses, rentals..."
              placeholderTextColor={colors.neutral.gray500}
              multiline
              maxLength={500}
              editable={!loading}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!inputText.trim() || loading) && styles.sendButtonDisabled,
              ]}
              onPress={() => handleSendMessage()}
              disabled={!inputText.trim() || loading}
              accessibilityLabel="Send message"
            >
              <Send size={18} color={colors.neutral.white} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.secondary.DEFAULT,
  },
  container: {
    flex: 1,
    backgroundColor: colors.neutral.gray50,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.secondary.DEFAULT,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary.dark,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(249, 115, 22, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(249, 115, 22, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.white,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primary.DEFAULT,
  },
  statusText: {
    fontSize: 11,
    color: colors.neutral.gray300,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerButton: {
    padding: 6,
  },
  feed: {
    flex: 1,
  },
  feedContent: {
    padding: 16,
    paddingBottom: 24,
    gap: 12,
  },
  messageWrapper: {
    flexDirection: "row",
    width: "100%",
  },
  userMessageWrapper: {
    justifyContent: "flex-end",
  },
  botMessageWrapper: {
    justifyContent: "flex-start",
  },
  messageBubble: {
    maxWidth: "86%",
    borderRadius: 18,
    padding: 14,
  },
  userBubble: {
    backgroundColor: colors.primary.DEFAULT,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: colors.neutral.white,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    shadowColor: colors.neutral.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userMessageText: {
    color: colors.neutral.white,
  },
  botMessageText: {
    color: colors.secondary.dark,
  },
  loadingBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 13,
    color: colors.neutral.gray600,
    fontStyle: "italic",
  },
  escalationCard: {
    marginTop: 12,
    backgroundColor: "rgba(249, 115, 22, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(249, 115, 22, 0.3)",
    borderRadius: 12,
    padding: 12,
  },
  escalationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  escalationTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.tertiary.dark,
  },
  escalationBody: {
    fontSize: 12,
    color: colors.neutral.gray700,
    lineHeight: 16,
    marginBottom: 8,
  },
  emailForm: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  emailInput: {
    flex: 1,
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    color: colors.secondary.dark,
  },
  emailSubmitButton: {
    backgroundColor: colors.tertiary.DEFAULT,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  emailSubmitInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  emailSubmitText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
  },
  emailConfirmed: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  emailConfirmedText: {
    fontSize: 12,
    color: colors.primary.DEFAULT,
    fontWeight: "600",
  },
  recommendationsContainer: {
    marginTop: 12,
    gap: 8,
  },
  recommendationsHeader: {
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 0.5,
    color: colors.primary.DEFAULT,
  },
  recommendationCard: {
    backgroundColor: colors.neutral.gray50,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    padding: 10,
  },
  recHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  recTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.secondary.DEFAULT,
  },
  recCategoryBadge: {
    backgroundColor: "rgba(0, 135, 81, 0.1)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  recCategoryText: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.primary.DEFAULT,
  },
  recDescription: {
    fontSize: 11,
    color: colors.neutral.gray600,
    lineHeight: 15,
    marginBottom: 8,
  },
  recActionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  recActionText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.primary.DEFAULT,
  },
  startersContainer: {
    marginTop: 8,
    gap: 8,
  },
  startersHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  startersHeaderText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray500,
  },
  starterButton: {
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray200,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  starterButtonText: {
    fontSize: 13,
    color: colors.secondary.dark,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.gray200,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.neutral.gray100,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 13,
    maxHeight: 100,
    color: colors.secondary.dark,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary.DEFAULT,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: {
    backgroundColor: colors.neutral.gray300,
  },
});
