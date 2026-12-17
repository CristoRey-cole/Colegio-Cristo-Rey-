import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Mission, MissionResult } from '../types/game';
import {
  COLORS,
  ESCALA_NICARAGUA_META,
  MATERIA_META,
  RADIUS,
  SPACING,
} from '../theme/theme';
import { soundService } from '../services/soundService';

interface MissionSummaryScreenProps {
  mission: Mission;
  result: MissionResult;
  onPlayAnother: () => void;
  onGoHome: () => void;
}

export const MissionSummaryScreen: React.FC<MissionSummaryScreenProps> = ({
  mission,
  result,
  onPlayAnother,
  onGoHome,
}) => {
  const firstTryCount = result.detallesRetos.filter(
    (r) => r.primerIntento
  ).length;
  const retryCount = result.detallesRetos.length - firstTryCount;

  const escalaInfo = result.escalaNicaragua
    ? ESCALA_NICARAGUA_META[result.escalaNicaragua]
    : null;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.celebrationCard}>
        <View style={styles.trophyCircle}>
          <Text style={styles.trophyEmoji}>🎉</Text>
        </View>
        <Text style={styles.title}>¡Misión completada!</Text>
        <Text style={styles.missionName}>
          {mission.iconoEmoji} {mission.titulo}
        </Text>

        {mission.nivelVisual === 'preescolar' ? (
          <View style={styles.preescolarBox}>
            <Text style={styles.starsText}>
              {'⭐'.repeat(result.estrellasPreescolar ?? 3)}
            </Text>
            <View style={styles.indicatorBadge}>
              <Ionicons
                name="sparkles"
                size={18}
                color={COLORS.success}
              />
              <Text style={styles.indicatorText}>
                Nivel: {result.indicadorPreescolar}
              </Text>
            </View>
            <Text style={styles.encouragement}>
              ¡Gran esfuerzo! Completaste todos los juegos paso a paso.
            </Text>
          </View>
        ) : (
          <View style={styles.primariaBox}>
            <Text style={styles.scoreBig}>{result.porcentaje} / 100</Text>
            {escalaInfo && result.escalaNicaragua && (
              <View
                style={[
                  styles.scaleBadge,
                  { backgroundColor: escalaInfo.bgTint },
                ]}
              >
                <Ionicons
                  name="ribbon"
                  size={20}
                  color={escalaInfo.color}
                />
                <Text style={[styles.scaleText, { color: escalaInfo.color }]}>
                  {result.escalaNicaragua} · {escalaInfo.nombre}
                </Text>
              </View>
            )}
            <Text style={styles.attemptsSummary}>
              {firstTryCount} al 1.er intento · {retryCount} con reintentos
            </Text>
          </View>
        )}
      </View>

      {/* Desglose por reto */}
      <View style={styles.breakdownCard}>
        <Text style={styles.sectionTitle}>Resumen por asignatura</Text>
        {result.detallesRetos.map((reto, idx) => {
          const meta = MATERIA_META[reto.materia];
          return (
            <View key={`${reto.retoId}-${idx}`} style={styles.retoRow}>
              <View
                style={[styles.retoIcon, { backgroundColor: meta.bgTint }]}
              >
                <Text style={styles.retoEmoji}>{meta.emoji}</Text>
              </View>
              <View style={styles.retoInfo}>
                <Text style={styles.retoSubject}>{meta.label}</Text>
                <Text style={styles.retoAttempts}>
                  {reto.intentos === 1
                    ? 'Acertado al 1.er intento (100%)'
                    : `Completado en ${reto.intentos} intentos (${reto.puntajeObtenido}%)`}
                </Text>
              </View>
              <Ionicons
                name={
                  reto.primerIntento ? 'checkmark-circle' : 'refresh-circle'
                }
                size={24}
                color={reto.primerIntento ? COLORS.success : COLORS.warning}
              />
            </View>
          );
        })}
      </View>

      <Text style={styles.savedNote}>
        <Ionicons name="save-outline" size={14} color={COLORS.primary} />{' '}
        Resultados guardados en vivo para el Panel Docente.
      </Text>

      <View style={styles.actions}>
        <Pressable
          onPress={() => {
            soundService.play('tap');
            onPlayAnother();
          }}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="game-controller" size={22} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>Elegir otra misión</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            soundService.play('tap');
            onGoHome();
          }}
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="home-outline" size={20} color={COLORS.primary} />
          <Text style={styles.secondaryBtnText}>Ir al inicio (Demo)</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  celebrationCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.successBorder,
    alignItems: 'center',
    gap: 10,
  },
  trophyCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trophyEmoji: {
    fontSize: 44,
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  missionName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  preescolarBox: {
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  starsText: {
    fontSize: 34,
    letterSpacing: 4,
  },
  indicatorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  indicatorText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#14532D',
  },
  encouragement: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  primariaBox: {
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  scoreBig: {
    fontSize: 36,
    fontWeight: '900',
    color: COLORS.primary,
  },
  scaleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  scaleText: {
    fontSize: 14,
    fontWeight: '800',
  },
  attemptsSummary: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  breakdownCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  retoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  retoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retoEmoji: {
    fontSize: 20,
  },
  retoInfo: {
    flex: 1,
  },
  retoSubject: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  retoAttempts: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  savedNote: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actions: {
    gap: 10,
  },
  primaryBtn: {
    minHeight: 54,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    minHeight: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
