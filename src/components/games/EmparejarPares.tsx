import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  EmparejarParesChallenge,
  MatchPair,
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

interface EmparejarParesProps {
  challenge: EmparejarParesChallenge;
  nivel: NivelVisual;
  onSolved: (intentos: number) => void;
}

function deterministicShuffle(pairs: MatchPair[]): MatchPair[] {
  const copy = [...pairs];
  if (copy.length <= 1) return copy;
  // Rotación + intercambio para que nunca queden alineados trivialmente
  const shifted = [...copy.slice(1), copy[0]];
  if (shifted.length >= 3) {
    const tmp = shifted[1];
    shifted[1] = shifted[shifted.length - 1];
    shifted[shifted.length - 1] = tmp;
  }
  return shifted;
}

export const EmparejarPares: React.FC<EmparejarParesProps> = ({
  challenge,
  nivel,
  onSolved,
}) => {
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [errorCount, setErrorCount] = useState(0);
  const [lastMismatch, setLastMismatch] = useState<{
    leftId: string;
    rightId: string;
  } | null>(null);

  const tapLockRef = useRef(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const rightColumn = useMemo(
    () => deterministicShuffle(challenge.pares),
    [challenge.pares]
  );

  useEffect(() => {
    setSelectedLeftId(null);
    setMatchedIds([]);
    setErrorCount(0);
    setLastMismatch(null);
    tapLockRef.current = false;
    shakeAnim.setValue(0);
  }, [challenge.id, shakeAnim]);

  const triggerShake = () => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: -9,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 9,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -6,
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

  const handleTapLeft = (pairId: string) => {
    if (matchedIds.includes(pairId) || tapLockRef.current) return;
    soundService.play('tap');
    setLastMismatch(null);
    setSelectedLeftId((prev) => (prev === pairId ? null : pairId));
  };

  const handleTapRight = (rightPairId: string) => {
    if (matchedIds.includes(rightPairId) || tapLockRef.current) return;
    if (!selectedLeftId) {
      // Guía suave si tocó primero la derecha
      soundService.play('tap');
      return;
    }

    tapLockRef.current = true;
    setTimeout(() => {
      tapLockRef.current = false;
    }, 320);

    if (selectedLeftId === rightPairId) {
      soundService.play('success');
      setMatchedIds((prev) => [...prev, rightPairId]);
      setSelectedLeftId(null);
      setLastMismatch(null);
    } else {
      soundService.play('retry');
      setErrorCount((prev) => prev + 1);
      setLastMismatch({ leftId: selectedLeftId, rightId: rightPairId });
      setSelectedLeftId(null);
      triggerShake();
    }
  };

  const allMatched = matchedIds.length === challenge.pares.length;

  const handleContinue = () => {
    if (tapLockRef.current) return;
    tapLockRef.current = true;
    soundService.play('tap');
    // 0 errores = 1.er intento (100%); 1 error = 2.º intento (60%); 2+ errores = 3.º+ (25%)
    onSolved(1 + errorCount);
  };

  const materiaMeta = MATERIA_META[challenge.materia];
  const minCardHeight =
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

      <View style={styles.headerCard}>
        <Text
          style={[
            styles.questionText,
            nivel === 'preescolar' && styles.questionTextPreescolar,
          ]}
        >
          {challenge.pregunta}
        </Text>
        <Text style={styles.instructionText}>
          {selectedLeftId
            ? 'Ahora toca su pareja en la columna derecha'
            : challenge.instruccion || 'Toca un cuadro a la izquierda y únelo con la derecha'}
        </Text>
      </View>

      <Animated.View
        style={[
          styles.columnsWrap,
          { transform: [{ translateX: shakeAnim }] },
        ]}
      >
        <View style={styles.column}>
          {challenge.pares.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedLeftId === pair.id;
            const isMismatch = lastMismatch?.leftId === pair.id;

            return (
              <Pressable
                key={`left-${pair.id}`}
                onPress={() => handleTapLeft(pair.id)}
                disabled={isMatched}
                style={({ pressed }) => [
                  styles.pairCard,
                  { minHeight: minCardHeight },
                  isSelected && styles.pairSelected,
                  isMatched && styles.pairMatched,
                  isMismatch && styles.pairMismatch,
                  pressed && !isMatched && styles.pressed,
                ]}
              >
                {pair.izquierdaEmoji ? (
                  <Text style={styles.pairEmoji}>{pair.izquierdaEmoji}</Text>
                ) : null}
                <Text
                  style={[
                    styles.pairText,
                    nivel === 'preescolar' && styles.pairTextPreescolar,
                  ]}
                >
                  {pair.izquierda}
                </Text>
                {isMatched ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.success}
                  />
                ) : isSelected ? (
                  <Ionicons
                    name="radio-button-on"
                    size={18}
                    color={COLORS.primary}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.column}>
          {rightColumn.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isMismatch = lastMismatch?.rightId === pair.id;

            return (
              <Pressable
                key={`right-${pair.id}`}
                onPress={() => handleTapRight(pair.id)}
                disabled={isMatched}
                style={({ pressed }) => [
                  styles.pairCard,
                  { minHeight: minCardHeight },
                  selectedLeftId && !isMatched && styles.pairTargetReady,
                  isMatched && styles.pairMatched,
                  isMismatch && styles.pairMismatch,
                  pressed && !isMatched && styles.pressed,
                ]}
              >
                {pair.derechaEmoji ? (
                  <Text style={styles.pairEmoji}>{pair.derechaEmoji}</Text>
                ) : null}
                <Text
                  style={[
                    styles.pairText,
                    nivel === 'preescolar' && styles.pairTextPreescolar,
                  ]}
                >
                  {pair.derecha}
                </Text>
                {isMatched ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.success}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </Animated.View>

      {lastMismatch && !allMatched && (
        <View style={styles.retryBanner}>
          <Ionicons name="refresh-circle" size={22} color={COLORS.retry} />
          <Text style={styles.retryText}>
            Esa pareja no coincide. ¡Prueba otra combinación!
          </Text>
        </View>
      )}

      {allMatched && (
        <View style={styles.successBox}>
          <View style={styles.successHeader}>
            <Ionicons
              name="checkmark-circle"
              size={26}
              color={COLORS.success}
            />
            <Text style={styles.successTitle}>¡Todas conectadas!</Text>
          </View>
          <Text style={styles.successBody}>{challenge.explicacionBreve}</Text>
          <Pressable
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.continueButton,
              { minHeight: minCardHeight },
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
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 24,
  },
  questionTextPreescolar: {
    fontSize: 20,
    lineHeight: 27,
  },
  instructionText: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    textAlign: 'center',
  },
  columnsWrap: {
    flexDirection: 'row',
    gap: 10,
  },
  column: {
    flex: 1,
    gap: 10,
  },
  pairCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pairSelected: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  pairTargetReady: {
    borderColor: '#93C5FD',
    borderStyle: 'dashed',
  },
  pairMatched: {
    backgroundColor: COLORS.successSoft,
    borderColor: COLORS.success,
  },
  pairMismatch: {
    backgroundColor: COLORS.retrySoft,
    borderColor: COLORS.retryBorder,
  },
  pairEmoji: {
    fontSize: 22,
  },
  pairText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  pairTextPreescolar: {
    fontSize: 15,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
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
  },
  continueText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
