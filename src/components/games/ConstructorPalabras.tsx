import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ConstructorPalabrasChallenge,
  NivelVisual,
} from '../../types/game';
import {
  COLORS,
  MATERIA_META,
  RADIUS,
  SPACING,
  TOUCH_TARGETS,
} from '../../theme/theme';
import { soundService } from '../../services/soundService';

interface ConstructorPalabrasProps {
  challenge: ConstructorPalabrasChallenge;
  nivel: NivelVisual;
  onSolved: (intentos: number) => void;
}

export const ConstructorPalabras: React.FC<ConstructorPalabrasProps> = ({
  challenge,
  nivel,
  onSolved,
}) => {
  // Guardamos índices del array `fichas` para soportar fichas repetidas sin ambigüedad
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'playing' | 'retry' | 'success'>('playing');

  const tapLockRef = useRef(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setSelectedIndices([]);
    setAttempts(0);
    setStatus('playing');
    tapLockRef.current = false;
    shakeAnim.setValue(0);
  }, [challenge.id, shakeAnim]);

  const triggerShake = () => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -7,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 45,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const totalSlots = challenge.respuestaSecuencia.length;
  const isComplete = selectedIndices.length === totalSlots;

  const handlePickTile = (tileIndex: number) => {
    if (status === 'success' || tapLockRef.current) return;
    if (selectedIndices.includes(tileIndex) || isComplete) return;

    tapLockRef.current = true;
    setTimeout(() => {
      tapLockRef.current = false;
    }, 180);

    soundService.play('tap');
    setStatus('playing');
    setSelectedIndices((prev) => [...prev, tileIndex]);
  };

  const handleRemoveSlot = (slotPosition: number) => {
    if (status === 'success' || tapLockRef.current) return;
    if (slotPosition >= selectedIndices.length) return;

    soundService.play('tap');
    setStatus('playing');
    setSelectedIndices((prev) =>
      prev.filter((_, idx) => idx !== slotPosition)
    );
  };

  const handleClear = () => {
    if (status === 'success' || selectedIndices.length === 0) return;
    soundService.play('tap');
    setStatus('playing');
    setSelectedIndices([]);
  };

  const handleCheck = () => {
    if (!isComplete || status === 'success' || tapLockRef.current) return;

    tapLockRef.current = true;
    setTimeout(() => {
      tapLockRef.current = false;
    }, 400);

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const built = selectedIndices.map((idx) => challenge.fichas[idx]);
    const isCorrect = built.every(
      (token, i) => token === challenge.respuestaSecuencia[i]
    );

    if (isCorrect) {
      soundService.play('success');
      setStatus('success');
    } else {
      soundService.play('retry');
      setStatus('retry');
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
  const minBtnHeight =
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

      <View style={styles.questionCard}>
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

        {challenge.pista ? (
          <View style={styles.hintPill}>
            <Ionicons name="bulb-outline" size={16} color={COLORS.warning} />
            <Text style={styles.hintText}>{challenge.pista}</Text>
          </View>
        ) : null}
      </View>

      <Animated.View
        style={[
          styles.slotsRow,
          { transform: [{ translateX: shakeAnim }] },
        ]}
      >
        {challenge.respuestaSecuencia.map((_, slotIdx) => {
          const pickedIndex = selectedIndices[slotIdx];
          const hasTile = pickedIndex !== undefined;
          const label = hasTile ? challenge.fichas[pickedIndex] : '';

          return (
            <Pressable
              key={`slot-${slotIdx}`}
              onPress={() => handleRemoveSlot(slotIdx)}
              disabled={!hasTile || status === 'success'}
              style={({ pressed }) => [
                styles.slotBox,
                { minHeight: minBtnHeight },
                hasTile && styles.slotFilled,
                status === 'success' && styles.slotSuccess,
                status === 'retry' && styles.slotRetry,
                pressed && hasTile && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.slotText,
                  nivel === 'preescolar' && styles.slotTextPreescolar,
                ]}
              >
                {label || '—'}
              </Text>
            </Pressable>
          );
        })}
      </Animated.View>

      <Text style={styles.bankLabel}>
        {challenge.instruccion || 'Toca las fichas en orden (toca arriba para quitar):'}
      </Text>

      <View style={styles.bankGrid}>
        {challenge.fichas.map((ficha, idx) => {
          const used = selectedIndices.includes(idx);
          return (
            <Pressable
              key={`tile-${idx}-${ficha}`}
              onPress={() => handlePickTile(idx)}
              disabled={used || status === 'success'}
              style={({ pressed }) => [
                styles.tileButton,
                { minHeight: minBtnHeight },
                used && styles.tileUsed,
                pressed && !used && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.tileText,
                  nivel === 'preescolar' && styles.tileTextPreescolar,
                  used && styles.tileTextUsed,
                ]}
              >
                {ficha}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {status === 'retry' && (
        <View style={styles.retryBanner}>
          <Ionicons name="refresh-circle" size={22} color={COLORS.retry} />
          <Text style={styles.retryText}>
            ¡Casi! Toca una ficha arriba para cambiar el orden e intenta de nuevo.
          </Text>
        </View>
      )}

      {status !== 'success' && (
        <View style={styles.actionRow}>
          <Pressable
            onPress={handleClear}
            disabled={selectedIndices.length === 0}
            style={({ pressed }) => [
              styles.clearButton,
              { minHeight: minBtnHeight },
              selectedIndices.length === 0 && styles.disabledButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="backspace-outline" size={20} color={COLORS.textSecondary} />
            <Text style={styles.clearText}>Limpiar</Text>
          </Pressable>

          <Pressable
            onPress={handleCheck}
            disabled={!isComplete}
            style={({ pressed }) => [
              styles.checkButton,
              { minHeight: minBtnHeight },
              !isComplete && styles.disabledButton,
              pressed && isComplete && styles.pressed,
            ]}
          >
            <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
            <Text style={styles.checkText}>Comprobar</Text>
          </Pressable>
        </View>
      )}

      {status === 'success' && (
        <View style={styles.successBox}>
          <View style={styles.successHeader}>
            <Ionicons
              name="checkmark-circle"
              size={26}
              color={COLORS.success}
            />
            <Text style={styles.successTitle}>
              ¡Palabra formada: {challenge.palabraObjetivo}!
            </Text>
          </View>
          <Text style={styles.successBody}>{challenge.explicacionBreve}</Text>
          <Pressable
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.continueButton,
              { minHeight: minBtnHeight },
              pressed && styles.pressed,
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
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 8,
  },
  illustrationBubble: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.purpleSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationEmoji: {
    fontSize: 36,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 25,
  },
  questionTextPreescolar: {
    fontSize: 20,
    lineHeight: 28,
  },
  hintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.warningSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  hintText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
  slotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  slotBox: {
    minWidth: 54,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotFilled: {
    borderStyle: 'solid',
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  slotSuccess: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.successSoft,
  },
  slotRetry: {
    borderColor: COLORS.retry,
    backgroundColor: COLORS.retrySoft,
  },
  slotText: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  slotTextPreescolar: {
    fontSize: 22,
  },
  bankLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  bankGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  tileButton: {
    minWidth: 62,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileUsed: {
    backgroundColor: COLORS.surfaceSoft,
    borderColor: COLORS.border,
    opacity: 0.45,
  },
  tileText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.purple,
  },
  tileTextPreescolar: {
    fontSize: 22,
  },
  tileTextUsed: {
    color: COLORS.textMuted,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  clearButton: {
    flex: 1,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  clearText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  checkButton: {
    flex: 2,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  disabledButton: {
    opacity: 0.45,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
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
  retryText: {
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
    flex: 1,
    fontSize: 17,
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
  },
  continueText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
