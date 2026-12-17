import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NivelVisual, QuizVisualChallenge } from '../../types/game';
import {
  COLORS,
  MATERIA_META,
  RADIUS,
  SPACING,
  TOUCH_TARGETS,
} from '../../theme/theme';
import { soundService } from '../../services/soundService';

interface QuizVisualProps {
  challenge: QuizVisualChallenge;
  nivel: NivelVisual;
  onSolved: (intentos: number) => void;
}

export const QuizVisual: React.FC<QuizVisualProps> = ({
  challenge,
  nivel,
  onSolved,
}) => {
  const [attempts, setAttempts] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<'none' | 'retry' | 'success'>('none');

  const tapLockRef = useRef(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setAttempts(0);
    setWrongIds([]);
    setSolved(false);
    setFeedback('none');
    tapLockRef.current = false;
    shakeAnim.setValue(0);
  }, [challenge.id, shakeAnim]);

  const triggerShake = () => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -7,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 7,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 45,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSelectOption = (optionId: string) => {
    if (solved || tapLockRef.current) return;

    tapLockRef.current = true;
    setTimeout(() => {
      tapLockRef.current = false;
    }, 380);

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (optionId === challenge.respuestaCorrectaId) {
      soundService.play('success');
      setSolved(true);
      setFeedback('success');
    } else {
      soundService.play('retry');
      setFeedback('retry');
      if (!wrongIds.includes(optionId)) {
        setWrongIds((prev) => [...prev, optionId]);
      }
      triggerShake();
    }
  };

  const handleContinue = () => {
    if (tapLockRef.current) return;
    tapLockRef.current = true;
    soundService.play('tap');
    onSolved(Math.max(1, attempts));
  };

  const materiaMeta = MATERIA_META[challenge.materia];
  const minOptionHeight =
    nivel === 'preescolar'
      ? TOUCH_TARGETS.preescolarMinHeight
      : TOUCH_TARGETS.primariaMinHeight;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.subjectBadge,
          { backgroundColor: materiaMeta.bgTint },
        ]}
      >
        <Text style={styles.subjectEmoji}>{materiaMeta.emoji}</Text>
        <Text style={[styles.subjectText, { color: materiaMeta.color }]}>
          {materiaMeta.label}
        </Text>
      </View>

      <Animated.View
        style={[
          styles.questionCard,
          { transform: [{ translateX: shakeAnim }] },
        ]}
      >
        {challenge.ilustracionEmoji ? (
          <View style={styles.illustrationBubble}>
            <Text style={styles.illustrationEmoji}>
              {challenge.ilustracionEmoji}
            </Text>
          </View>
        ) : null}

        <Text
          style={[
            styles.questionText,
            nivel === 'preescolar' && styles.questionTextPreescolar,
          ]}
        >
          {challenge.pregunta}
        </Text>

        {challenge.instruccion ? (
          <Text style={styles.instructionText}>{challenge.instruccion}</Text>
        ) : null}
      </Animated.View>

      <View style={styles.optionsList}>
        {challenge.opciones.map((opt) => {
          const isCorrect = solved && opt.id === challenge.respuestaCorrectaId;
          const isWrong = wrongIds.includes(opt.id);

          return (
            <Pressable
              key={opt.id}
              onPress={() => handleSelectOption(opt.id)}
              disabled={solved}
              style={({ pressed }) => [
                styles.optionCard,
                { minHeight: minOptionHeight },
                isCorrect && styles.optionCorrect,
                isWrong && !isCorrect && styles.optionRetry,
                pressed && !solved && styles.optionPressed,
              ]}
            >
              <View style={styles.optionLeft}>
                {opt.emoji ? (
                  <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                ) : null}
                <Text
                  style={[
                    styles.optionText,
                    nivel === 'preescolar' && styles.optionTextPreescolar,
                    isCorrect && styles.optionTextCorrect,
                  ]}
                >
                  {opt.texto}
                </Text>
              </View>

              {isCorrect ? (
                <Ionicons
                  name="checkmark-circle"
                  size={28}
                  color={COLORS.success}
                />
              ) : isWrong ? (
                <Ionicons
                  name="refresh-circle"
                  size={26}
                  color={COLORS.retry}
                />
              ) : (
                <Ionicons
                  name="chevron-forward-circle-outline"
                  size={24}
                  color={COLORS.borderStrong}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      {feedback === 'retry' && (
        <View style={styles.retryBanner}>
          <Ionicons name="refresh-circle" size={22} color={COLORS.retry} />
          <Text style={styles.retryBannerText}>
            ¡Casi! Toca otra opción para intentarlo de nuevo.
          </Text>
        </View>
      )}

      {feedback === 'success' && (
        <View style={styles.successBox}>
          <View style={styles.successHeader}>
            <Ionicons
              name="checkmark-circle"
              size={26}
              color={COLORS.success}
            />
            <Text style={styles.successTitle}>¡Excelente!</Text>
          </View>
          <Text style={styles.successBody}>{challenge.explicacionBreve}</Text>
          <Pressable
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.continueButton,
              { minHeight: minOptionHeight },
              pressed && styles.optionPressed,
            ]}
          >
            <Text style={styles.continueText}>Continuar</Text>
            <Ionicons name="arrow-forward-circle" size={24} color="#FFFFFF" />
          </Pressable>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  subjectBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  subjectEmoji: {
    fontSize: 16,
  },
  subjectText: {
    fontSize: 13,
    fontWeight: '800',
  },
  questionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  illustrationBubble: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.secondarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  illustrationEmoji: {
    fontSize: 40,
  },
  questionText: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 26,
  },
  questionTextPreescolar: {
    fontSize: 21,
    lineHeight: 29,
  },
  instructionText: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  optionsList: {
    gap: 10,
  },
  optionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  optionCorrect: {
    backgroundColor: COLORS.successSoft,
    borderColor: COLORS.success,
  },
  optionRetry: {
    backgroundColor: COLORS.retrySoft,
    borderColor: COLORS.retryBorder,
  },
  optionPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  optionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionEmoji: {
    fontSize: 26,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  optionTextPreescolar: {
    fontSize: 18,
  },
  optionTextCorrect: {
    color: '#14532D',
  },
  retryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.retrySoft,
    borderWidth: 1.5,
    borderColor: COLORS.retryBorder,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  retryBannerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#9A3412',
  },
  successBox: {
    backgroundColor: COLORS.successSoft,
    borderWidth: 2,
    borderColor: COLORS.successBorder,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 10,
  },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#14532D',
  },
  successBody: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534',
    lineHeight: 20,
  },
  continueButton: {
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  continueText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
