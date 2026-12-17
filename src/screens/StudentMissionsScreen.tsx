import React, { useCallback, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import {
  COLORS,
  GRADO_LABELS,
  MATERIA_META,
  RADIUS,
  SPACING,
  TOUCH_TARGETS,
} from '../theme/theme';
import { getMissionsByNivel } from '../data';
import { LIVE_STUDENT_ID } from '../data/demoStudents';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { SoundToggleButton } from '../components/common/SoundToggleButton';
import { MissionResult, NivelVisual } from '../types/game';

export const StudentMissionsScreen: React.FC = () => {
  const [nivel, setNivel] = useState<NivelVisual>('preescolar');
  const [completedMap, setCompletedMap] = useState<
    Record<string, MissionResult>
  >({});

  const tapLockRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const [savedNivel, students] = await Promise.all([
          storageService.getSelectedNivel(),
          storageService.getStudents(),
        ]);
        if (!active) return;

        setNivel(savedNivel);
        const live = students.find((s) => s.id === LIVE_STUDENT_ID);
        const map: Record<string, MissionResult> = {};
        if (live) {
          for (const m of live.misionesCompletadas) {
            map[m.missionId] = m;
          }
        }
        setCompletedMap(map);
      })();

      return () => {
        active = false;
      };
    }, [])
  );

  const handleSwitchNivel = (nextNivel: NivelVisual) => {
    if (nextNivel === nivel || tapLockRef.current) return;
    soundService.play('tap');
    setNivel(nextNivel);
    void storageService.setSelectedNivel(nextNivel);
  };

  const handleStartMission = (missionId: string) => {
    if (tapLockRef.current) return;
    tapLockRef.current = true;
    setTimeout(() => {
      tapLockRef.current = false;
    }, 450);

    soundService.play('tap');
    router.push(`/mission/${missionId}`);
  };

  const missions = getMissionsByNivel(nivel);
  const buttonMinHeight =
    nivel === 'preescolar'
      ? TOUCH_TARGETS.preescolarMinHeight
      : TOUCH_TARGETS.primariaMinHeight;

  return (
    <View style={styles.screen}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            soundService.play('tap');
            router.replace('/');
          }}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          accessibilityLabel="Volver al inicio"
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          <Text style={styles.backText}>Inicio</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Modo Estudiante</Text>
        <SoundToggleButton compact />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Selector Preescolar / Primaria */}
        <View style={styles.levelSwitcher}>
          <Pressable
            onPress={() => handleSwitchNivel('preescolar')}
            style={({ pressed }) => [
              styles.switchTab,
              nivel === 'preescolar' && styles.switchTabActivePre,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.switchEmoji}>🧸</Text>
            <View>
              <Text
                style={[
                  styles.switchTitle,
                  nivel === 'preescolar' && styles.switchTitleActive,
                ]}
              >
                Preescolar
              </Text>
              <Text style={styles.switchSub}>5–6 años</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => handleSwitchNivel('primaria')}
            style={({ pressed }) => [
              styles.switchTab,
              nivel === 'primaria' && styles.switchTabActivePri,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.switchEmoji}>🧭</Text>
            <View>
              <Text
                style={[
                  styles.switchTitle,
                  nivel === 'primaria' && styles.switchTitleActive,
                ]}
              >
                Primaria
              </Text>
              <Text style={styles.switchSub}>7–12 años</Text>
            </View>
          </Pressable>
        </View>

        <Text style={styles.introBanner}>
          {nivel === 'preescolar'
            ? 'Botones grandes, letras claras y juegos paso a paso para los más pequeños.'
            : 'Misiones interdisciplinarias para Primaria Baja (1.º–3.º) y Primaria Alta (4.º–6.º).'}
        </Text>

        {/* Tarjetas de Misión */}
        {missions.map((mission) => {
          const result = completedMap[mission.id];
          const uniqueSubjects = Array.from(
            new Set(mission.retos.map((r) => r.materia))
          );

          return (
            <View
              key={mission.id}
              style={[
                styles.missionCard,
                { borderColor: result ? COLORS.successBorder : COLORS.border },
              ]}
            >
              <View style={styles.missionTop}>
                <View
                  style={[
                    styles.missionIcon,
                    { backgroundColor: `${mission.colorAcento}18` },
                  ]}
                >
                  <Text style={styles.missionEmoji}>{mission.iconoEmoji}</Text>
                </View>

                <View style={styles.missionMeta}>
                  <View style={styles.badgeRow}>
                    <View style={styles.gradeBadge}>
                      <Text style={styles.gradeBadgeText}>
                        {GRADO_LABELS[mission.grado]}
                      </Text>
                    </View>
                    <View style={styles.timeBadge}>
                      <Ionicons
                        name="time-outline"
                        size={13}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.timeText}>
                        {mission.duracionEstimadaMin} min · {mission.retos.length}{' '}
                        retos
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.missionTitle,
                      nivel === 'preescolar' && styles.missionTitlePreescolar,
                    ]}
                  >
                    {mission.titulo}
                  </Text>
                  <Text style={styles.missionSub}>{mission.subtitulo}</Text>
                </View>
              </View>

              {/* Materias mezcladas */}
              <View style={styles.subjectsRow}>
                {uniqueSubjects.map((mat) => {
                  const meta = MATERIA_META[mat];
                  return (
                    <View
                      key={mat}
                      style={[
                        styles.subjectPill,
                        { backgroundColor: meta.bgTint },
                      ]}
                    >
                      <Text style={styles.subjectPillText}>
                        {meta.emoji} {meta.shortLabel}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {result ? (
                <View style={styles.completedRibbon}>
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.success}
                  />
                  <Text style={styles.completedText}>
                    {mission.nivelVisual === 'preescolar'
                      ? `Completada · ${result.indicadorPreescolar} (${'⭐'.repeat(
                          result.estrellasPreescolar ?? 1
                        )})`
                      : `Completada · ${result.porcentaje} pts (${result.escalaNicaragua})`}
                  </Text>
                </View>
              ) : null}

              <Pressable
                onPress={() => handleStartMission(mission.id)}
                style={({ pressed }) => [
                  styles.playButton,
                  {
                    minHeight: buttonMinHeight,
                    backgroundColor: mission.colorAcento,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={result ? 'refresh-circle' : 'play-circle'}
                  size={24}
                  color="#FFFFFF"
                />
                <Text style={styles.playButtonText}>
                  {result ? 'Volver a jugar' : 'Iniciar misión'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 42,
    paddingHorizontal: 8,
    borderRadius: RADIUS.sm,
  },
  backText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  levelSwitcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: 6,
  },
  switchTab: {
    flex: 1,
    minHeight: 58,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
  },
  switchTabActivePre: {
    backgroundColor: '#FEF9C3',
    borderWidth: 2,
    borderColor: '#FACC15',
  },
  switchTabActivePri: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  switchEmoji: {
    fontSize: 24,
  },
  switchTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  switchTitleActive: {
    color: COLORS.textPrimary,
  },
  switchSub: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  introBanner: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  missionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    gap: 12,
  },
  missionTop: {
    flexDirection: 'row',
    gap: 12,
  },
  missionIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionEmoji: {
    fontSize: 34,
  },
  missionMeta: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  gradeBadge: {
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  gradeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  missionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  missionTitlePreescolar: {
    fontSize: 21,
  },
  missionSub: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  subjectsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subjectPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  subjectPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  completedRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successSoft,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  completedText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#14532D',
  },
  playButton: {
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  playButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
