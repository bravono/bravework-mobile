import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking,
} from "react-native";
import { colors } from "@bravework/theme";
import {
  Play,
  CheckCircle2,
  XCircle,
  Award,
  Star,
  Sparkles,
  ChevronRight,
  RotateCcw,
  X,
  Volume2,
  ExternalLink,
} from "lucide-react-native";
import {
  KidEpisode,
  KidLanguage,
  SUPPORTED_LANGUAGES,
  resolveEpisodeMetadata,
  resolveQuizQuestions,
  calculateQuizScore,
} from "../utils/kidsData";

export interface LessonQuizModalProps {
  visible: boolean;
  episode: KidEpisode | null;
  currentLanguage: KidLanguage;
  onClose: () => void;
  onLanguageChange?: (lang: KidLanguage) => void;
  onQuizCompleted: (episodeId: string, scorePercent: number, starsEarned: number, language: KidLanguage) => void;
}

export default function LessonQuizModal({
  visible,
  episode,
  currentLanguage,
  onClose,
  onLanguageChange,
  onQuizCompleted,
}: LessonQuizModalProps) {
  const [activeStage, setActiveStage] = useState<"video" | "quiz" | "result">("video");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [answersSubmitted, setAnswersSubmitted] = useState<Record<number, number>>({});
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  // Reset modal state when opening new episode
  const handleOpen = () => {
    setActiveStage("video");
    setCurrentQuestionIndex(0);
    setSelectedOptionIndex(null);
    setAnswersSubmitted({});
    setShowExplanation(false);
  };

  const localizedEpisode = useMemo(() => {
    if (!episode) return null;
    return resolveEpisodeMetadata(episode, currentLanguage);
  }, [episode, currentLanguage]);

  const quizQuestions = useMemo(() => {
    if (!episode) return [];
    return resolveQuizQuestions(episode, currentLanguage);
  }, [episode, currentLanguage]);

  if (!visible || !episode || !localizedEpisode) return null;

  const currentQ = quizQuestions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === quizQuestions.length - 1;

  const handleSelectOption = (idx: number) => {
    if (selectedOptionIndex !== null) return; // Prevent changing after selection
    setSelectedOptionIndex(idx);
    setShowExplanation(true);
    setAnswersSubmitted((prev) => ({
      ...prev,
      [currentQuestionIndex]: idx,
    }));
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      setActiveStage("result");
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOptionIndex(null);
      setShowExplanation(false);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOptionIndex(null);
    setAnswersSubmitted({});
    setShowExplanation(false);
    setActiveStage("quiz");
  };

  const handleFinishQuiz = () => {
    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (answersSubmitted[idx] === q.correctOptionIndex) {
        correctCount++;
      }
    });

    const scoreResult = calculateQuizScore(quizQuestions.length, correctCount);
    onQuizCompleted(episode.id, scoreResult.scorePercent, scoreResult.starsAwarded, currentLanguage);
    onClose();
  };

  // Compute live result score
  let correctCount = 0;
  quizQuestions.forEach((q, idx) => {
    if (answersSubmitted[idx] === q.correctOptionIndex) {
      correctCount++;
    }
  });
  const scoreResult = calculateQuizScore(quizQuestions.length, correctCount);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerTitleCol}>
              <Text style={styles.headerSubtitle}>
                Episode {localizedEpisode.episodeNumber} • {localizedEpisode.topic}
              </Text>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {localizedEpisode.title}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <X color={colors.neutral.gray700} size={20} />
            </TouchableOpacity>
          </View>

          {/* Multilingual Selector Pill Bar */}
          <View style={styles.languageBar}>
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = currentLanguage === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[styles.langChip, isSelected && styles.langChipActive]}
                  onPress={() => onLanguageChange && onLanguageChange(lang.code)}
                >
                  <Text style={[styles.langChipText, isSelected && styles.langChipTextActive]}>
                    {lang.code.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
            {/* STAGE 1: VIDEO LESSON PLAYER */}
            {activeStage === "video" && (
              <View style={styles.stageContainer}>
                <View style={styles.videoPlayerBox}>
                  <Image source={{ uri: localizedEpisode.thumbnailUrl }} style={styles.videoThumbnail} />
                  <View style={styles.videoOverlay}>
                    <TouchableOpacity
                      style={styles.playCenterBtn}
                      onPress={() => {
                        const url = `https://youtu.be/${localizedEpisode.youtubeId}`;
                        Linking.openURL(url).catch(() => {});
                      }}
                    >
                      <Play color={colors.neutral.white} size={28} fill={colors.neutral.white} />
                    </TouchableOpacity>
                    <Text style={styles.watchHintText}>Tap to Watch on YouTube (Free & No Ads)</Text>
                  </View>
                </View>

                <View style={styles.lessonMetaCard}>
                  <Text style={styles.lessonHeading}>{localizedEpisode.title}</Text>
                  <Text style={styles.lessonDescription}>{localizedEpisode.description}</Text>
                  <View style={styles.metaRow}>
                    <View style={styles.metaPill}>
                      <Volume2 color={colors.kids.secondary} size={14} />
                      <Text style={styles.metaPillText}>
                        Audio: {SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage)?.label}
                      </Text>
                    </View>
                    <View style={styles.metaPill}>
                      <Award color={colors.kids.orange} size={14} />
                      <Text style={styles.metaPillText}>{localizedEpisode.durationMinutes} Mins Lesson</Text>
                    </View>
                  </View>
                </View>

                <TouchableOpacity style={styles.startQuizCta} onPress={() => setActiveStage("quiz")}>
                  <Sparkles color={colors.neutral.white} size={18} />
                  <Text style={styles.startQuizCtaText}>I Finished Watching! Take Quiz</Text>
                  <ChevronRight color={colors.neutral.white} size={18} />
                </TouchableOpacity>
              </View>
            )}

            {/* STAGE 2: POST-LESSON INTERACTIVE QUIZ */}
            {activeStage === "quiz" && currentQ && (
              <View style={styles.stageContainer}>
                <View style={styles.quizProgressBar}>
                  <View
                    style={[
                      styles.quizProgressFill,
                      { width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.quizStepCounter}>
                  Question {currentQuestionIndex + 1} of {quizQuestions.length}
                </Text>

                <View style={styles.questionCard}>
                  <Text style={styles.questionText}>{currentQ.question}</Text>
                </View>

                <View style={styles.optionsList}>
                  {currentQ.options.map((optText, optIdx) => {
                    const isSelected = selectedOptionIndex === optIdx;
                    const isCorrect = optIdx === currentQ.correctOptionIndex;
                    let optionStyle = styles.optionButton;
                    let textStyle = styles.optionButtonText;

                    if (selectedOptionIndex !== null) {
                      if (isCorrect) {
                        optionStyle = [styles.optionButton, styles.optionCorrect] as any;
                        textStyle = [styles.optionButtonText, styles.optionCorrectText] as any;
                      } else if (isSelected && !isCorrect) {
                        optionStyle = [styles.optionButton, styles.optionWrong] as any;
                        textStyle = [styles.optionButtonText, styles.optionWrongText] as any;
                      }
                    }

                    return (
                      <TouchableOpacity
                        key={optIdx}
                        style={optionStyle}
                        onPress={() => handleSelectOption(optIdx)}
                        disabled={selectedOptionIndex !== null}
                      >
                        <View style={styles.optionLetterBadge}>
                          <Text style={styles.optionLetterText}>{String.fromCharCode(65 + optIdx)}</Text>
                        </View>
                        <Text style={textStyle}>{optText}</Text>
                        {selectedOptionIndex !== null && isCorrect && (
                          <CheckCircle2 color="#16a34a" size={20} />
                        )}
                        {selectedOptionIndex !== null && isSelected && !isCorrect && (
                          <XCircle color="#dc2626" size={20} />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {showExplanation && (
                  <View style={styles.explanationCard}>
                    <Text style={styles.explanationHeading}>
                      {selectedOptionIndex === currentQ.correctOptionIndex ? "Awesome Job!" : "Keep Learning!"}
                    </Text>
                    <Text style={styles.explanationText}>{currentQ.explanation}</Text>

                    <TouchableOpacity style={styles.nextQuestionBtn} onPress={handleNextQuestion}>
                      <Text style={styles.nextQuestionBtnText}>
                        {isLastQuestion ? "See Quiz Results" : "Next Question"}
                      </Text>
                      <ChevronRight color={colors.neutral.white} size={16} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* STAGE 3: QUIZ RESULT CELEBRATION */}
            {activeStage === "result" && (
              <View style={styles.resultContainer}>
                <View style={styles.trophyWrapper}>
                  <Award color={colors.kids.orange} size={64} />
                </View>

                <Text style={styles.resultTitle}>
                  {scoreResult.scorePercent === 100
                    ? "Perfect Score!"
                    : scoreResult.passed
                    ? "Great Adventure!"
                    : "Good Try!"}
                </Text>
                <Text style={styles.resultSubtitle}>
                  You scored {scoreResult.scorePercent}% on Episode {localizedEpisode.episodeNumber} in{" "}
                  {SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage)?.label}!
                </Text>

                {/* Stars Awarded */}
                <View style={styles.starsRow}>
                  {[1, 2, 3].map((starNum) => (
                    <Star
                      key={starNum}
                      color={starNum <= scoreResult.starsAwarded ? "#f59e0b" : "#cbd5e1"}
                      fill={starNum <= scoreResult.starsAwarded ? "#f59e0b" : "transparent"}
                      size={36}
                    />
                  ))}
                </View>
                <Text style={styles.starsEarnedText}>+{scoreResult.starsAwarded} Stars Earned</Text>

                {/* Action Buttons */}
                <View style={styles.resultActions}>
                  <TouchableOpacity style={styles.finishBtn} onPress={handleFinishQuiz}>
                    <CheckCircle2 color={colors.neutral.white} size={18} />
                    <Text style={styles.finishBtnText}>Collect Stars & Continue</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.retryBtn} onPress={handleRestartQuiz}>
                    <RotateCcw color={colors.neutral.gray700} size={16} />
                    <Text style={styles.retryBtnText}>Retake Quiz</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.neutral.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "90%",
    paddingTop: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.gray100,
  },
  headerTitleCol: {
    flex: 1,
    marginRight: 10,
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.kids.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.neutral.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  languageBar: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: colors.kids.bg,
  },
  langChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.neutral.white,
    borderWidth: 1,
    borderColor: colors.neutral.gray300,
  },
  langChipActive: {
    backgroundColor: colors.kids.secondary,
    borderColor: colors.kids.secondary,
  },
  langChipText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray700,
  },
  langChipTextActive: {
    color: colors.neutral.white,
  },
  bodyScroll: {
    flexGrow: 0,
  },
  bodyContent: {
    padding: 20,
    paddingBottom: 40,
  },
  stageContainer: {
    width: "100%",
  },
  videoPlayerBox: {
    position: "relative",
    aspectRatio: 16 / 9,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: colors.neutral.gray900,
  },
  videoThumbnail: {
    width: "100%",
    height: "100%",
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  playCenterBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#ef4444",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },
  watchHintText: {
    color: colors.neutral.white,
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 10,
  },
  lessonMetaCard: {
    backgroundColor: colors.kids.bg,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },
  lessonHeading: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
  },
  lessonDescription: {
    fontSize: 13,
    color: colors.neutral.gray600,
    marginTop: 4,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.neutral.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaPillText: {
    fontSize: 11,
    fontWeight: "bold",
    color: colors.neutral.gray800,
  },
  startQuizCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.kids.secondary,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 20,
  },
  startQuizCtaText: {
    color: colors.neutral.white,
    fontSize: 15,
    fontWeight: "bold",
  },
  quizProgressBar: {
    height: 6,
    backgroundColor: colors.neutral.gray200,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  quizProgressFill: {
    height: "100%",
    backgroundColor: colors.kids.secondary,
  },
  quizStepCounter: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.kids.secondary,
    marginBottom: 12,
  },
  questionCard: {
    backgroundColor: colors.kids.bg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  questionText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.neutral.gray900,
    lineHeight: 22,
  },
  optionsList: {
    gap: 10,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.neutral.gray200,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  optionCorrect: {
    borderColor: "#16a34a",
    backgroundColor: "#f0fdf4",
  },
  optionWrong: {
    borderColor: "#dc2626",
    backgroundColor: "#fef2f2",
  },
  optionLetterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.kids.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  optionLetterText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.neutral.gray800,
  },
  optionButtonText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: colors.neutral.gray800,
  },
  optionCorrectText: {
    color: "#16a34a",
    fontWeight: "bold",
  },
  optionWrongText: {
    color: "#dc2626",
    fontWeight: "bold",
  },
  explanationCard: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },
  explanationHeading: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1e40af",
  },
  explanationText: {
    fontSize: 13,
    color: "#1e3a8a",
    marginTop: 4,
    lineHeight: 18,
  },
  nextQuestionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.kids.secondary,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  nextQuestionBtnText: {
    color: colors.neutral.white,
    fontSize: 13,
    fontWeight: "bold",
  },
  resultContainer: {
    alignItems: "center",
    paddingVertical: 10,
  },
  trophyWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#fef3c7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.neutral.gray900,
  },
  resultSubtitle: {
    fontSize: 13,
    color: colors.neutral.gray600,
    textAlign: "center",
    marginTop: 4,
    paddingHorizontal: 20,
    lineHeight: 18,
  },
  starsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  starsEarnedText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#d97706",
    marginTop: 8,
  },
  resultActions: {
    width: "100%",
    gap: 10,
    marginTop: 24,
  },
  finishBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.kids.secondary,
    paddingVertical: 14,
    borderRadius: 14,
  },
  finishBtnText: {
    color: colors.neutral.white,
    fontSize: 14,
    fontWeight: "bold",
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.neutral.gray100,
    paddingVertical: 12,
    borderRadius: 14,
  },
  retryBtnText: {
    color: colors.neutral.gray800,
    fontSize: 13,
    fontWeight: "bold",
  },
});
