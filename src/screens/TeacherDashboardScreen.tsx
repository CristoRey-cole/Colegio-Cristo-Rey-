import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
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
  ESCALA_NICARAGUA_META,
  GRADO_LABELS,
  MATERIA_META,
  RADIUS,
  SPACING,
} from '../theme/theme';
import { StudentProfile } from '../types/game';
import { storageService } from '../services/storageService';
import {
  computeStudentOverview,
  computeSubjectBreakdown,
} from '../services/gradingService';
import { soundService } from '../services/soundService';
import { SoundToggleButton } from '../components/common/SoundToggleButton';
import { LIVE_STUDENT_ID } from '../data/demoStudents';

export const TeacherDashboardScreen: React.FC = () => {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string>(LIVE_STUDENT_ID);
  const [resetModalVisible, setResetModalVisible] = useState(false);

  const loadStudents = useCallback(async () => {
    const list = await storageService.getStudents();
    setStudents(list);
    setSelectedId((prev) =>
      list.some((s) => s.id === prev) ? prev : list[0]?.id ?? LIVE_STUDENT_ID
    );
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  useFocusEffect(
    useCallback(() => {
      void loadStudents();
    }, [loadStudents])
  );

  const selectedStudent =
    students.find((s) => s.id === selectedId) ?? students[0];

  const handleConfirmReset = async () => {
    soundService.play('tap');
    const fresh = await storageService.resetDemoData();
    setStudents(fresh);
    setResetModalVisible(false);
  };

  if (!selectedStudent) {
    return null;
  }

  const overview = computeStudentOverview(selectedStudent.misionesCompletadas);
  const subjects = computeSubjectBreakdown(selectedStudent.misionesCompletadas);
  const escalaMeta = ESCALA_NICARAGUA_META[overview.escalaNicaragua];

  // Si el estudiante en vivo jugó misiones de preescolar y/o primaria, usamos el nivel de su última misión
  const activeLevel =
    selectedStudent.misionesCompletadas[0]?.nivelVisual ??
    selectedStudent.nivel;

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
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          <Text style={styles.backText}>Inicio</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Panel Docente</Text>
        <SoundToggleButton compact />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Selector de Estudiantes */}
        <Text style={styles.sectionLabel}>Estudiantes de la demo</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.studentStrip}
        >
          {students.map((student) => {
            const isSelected = student.id === selectedStudent.id;
            return (
              <Pressable
                key={student.id}
                onPress={() => {
                  soundService.play('tap');
                  setSelectedId(student.id);
                }}
                style={({ pressed }) => [
                  styles.studentChip,
                  isSelected && styles.studentChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.studentAvatar}>{student.avatarEmoji}</Text>
                <View>
                  <Text
                    style={[
                      styles.studentName,
                      isSelected && styles.studentNameSelected,
                    ]}
                  >
                    {student.esDemoEnVivo ? 'Sesión en vivo' : student.nombre}
                  </Text>
                  <Text style={styles.studentMeta}>
                    {student.misionesCompletadas.length}{' '}
                    {student.misionesCompletadas.length === 1
                      ? 'misión'
                      : 'misiones'}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Tarjeta Resumen del Estudiante */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View style={styles.bigAvatar}>
              <Text style={styles.bigAvatarEmoji}>
                {selectedStudent.avatarEmoji}
              </Text>
            </View>
            <View style={styles.summaryTitles}>
              <Text style={styles.studentFullName}>
                {selectedStudent.nombre}
              </Text>
              <Text style={styles.studentGradeText}>
                {GRADO_LABELS[
                  selectedStudent.misionesCompletadas[0]?.grado ??
                    selectedStudent.grado
                ]}
              </Text>
            </View>
          </View>

          {overview.totalMisiones === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons
                name="game-controller-outline"
                size={32}
                color={COLORS.primary}
              />
              <Text style={styles.emptyTitle}>
                Aún no hay partidas en vivo
              </Text>
              <Text style={styles.emptyText}>
                Juega una misión en el Perfil Estudiante y vuelve aquí para ver
                los resultados en tiempo real.
              </Text>
              <Pressable
                onPress={() => {
                  soundService.play('tap');
                  router.push('/student');
                }}
                style={({ pressed }) => [
                  styles.goPlayButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="play" size={18} color="#FFFFFF" />
                <Text style={styles.goPlayText}>Ir a jugar demo</Text>
              </Pressable>
            </View>
          ) : activeLevel === 'preescolar' ? (
            /* Vista cualitativa para Preescolar */
            <View style={styles.evalBox}>
              <View style={styles.kpiRow}>
                <View style={styles.kpiTile}>
                  <Text style={styles.kpiLabel}>Estrellas</Text>
                  <Text style={styles.kpiStars}>
                    {'⭐'.repeat(
                      Math.max(1, Math.round(overview.estrellasPromedio))
                    )}
                  </Text>
                </View>
                <View style={styles.kpiTile}>
                  <Text style={styles.kpiLabel}>Indicador</Text>
                  <Text style={styles.kpiValueGreen}>
                    {selectedStudent.misionesCompletadas[0]
                      ?.indicadorPreescolar ?? 'Logrado'}
                  </Text>
                </View>
              </View>

              <View style={styles.attemptsSplit}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={COLORS.success}
                />
                <Text style={styles.attemptsSplitText}>
                  {overview.primerIntento} retos al 1.er intento ·{' '}
                  {overview.conReintentos} con acompañamiento/reintento
                </Text>
              </View>
            </View>
          ) : (
            /* Vista numérica + Escala Nicaragua para Primaria */
            <View style={styles.evalBox}>
              <View style={styles.kpiRow}>
                <View style={styles.kpiTile}>
                  <Text style={styles.kpiLabel}>Promedio</Text>
                  <Text style={styles.kpiScore}>
                    {overview.promedioGeneral}
                    <Text style={styles.kpiScoreSub}>/100</Text>
                  </Text>
                </View>

                <View
                  style={[
                    styles.scaleTile,
                    { backgroundColor: escalaMeta.bgTint },
                  ]}
                >
                  <Text style={[styles.scaleCode, { color: escalaMeta.color }]}>
                    {overview.escalaNicaragua}
                  </Text>
                  <Text style={[styles.scaleName, { color: escalaMeta.color }]}>
                    {escalaMeta.nombre}
                  </Text>
                </View>
              </View>

              <View style={styles.attemptsSplit}>
                <Ionicons
                  name="analytics-outline"
                  size={18}
                  color={COLORS.primary}
                />
                <Text style={styles.attemptsSplitText}>
                  1.er intento: {overview.primerIntento} retos · Con
                  reintentos: {overview.conReintentos} retos
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Desglose por Asignatura */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Desglose por asignatura</Text>
          <Text style={styles.cardSub}>
            Pondera aciertos al 1.er intento (100%), 2.º (60%) y 3.º+ (25%).
          </Text>

          <View style={styles.subjectList}>
            {subjects.map((item) => {
              const meta = MATERIA_META[item.materia];
              const hasData = item.retosCompletados > 0;
              return (
                <View key={item.materia} style={styles.subjectRow}>
                  <View style={styles.subjectTop}>
                    <View style={styles.subjectLeft}>
                      <Text style={styles.subjectEmoji}>{meta.emoji}</Text>
                      <Text style={styles.subjectName}>{meta.label}</Text>
                    </View>
                    <Text style={styles.subjectStat}>
                      {hasData
                        ? `${item.precisionPorcentaje}% · ${item.intentosTotales} int.`
                        : 'Sin datos aún'}
                    </Text>
                  </View>

                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${hasData ? item.precisionPorcentaje : 0}%`,
                          backgroundColor: meta.color,
                        },
                      ]}
                    />
                  </View>

                  {hasData && (
                    <Text style={styles.subjectDetail}>
                      1.er intento: {item.aciertosPrimerIntento} · Con
                      reintentos: {item.aciertosConReintentos} · Promedio:{' '}
                      {item.promedioIntentos} int./reto
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Historial de Misiones */}
        {selectedStudent.misionesCompletadas.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Misiones registradas</Text>
            {selectedStudent.misionesCompletadas.map((m) => (
              <View key={m.id} style={styles.historyRow}>
                <View style={styles.historyLeft}>
                  <Text style={styles.historyTitle}>{m.missionTitulo}</Text>
                  <Text style={styles.historyMeta}>
                    {GRADO_LABELS[m.grado]} · {m.detallesRetos.length} retos ·{' '}
                    {m.duracionSegundos}s
                  </Text>
                </View>
                <View style={styles.historyBadge}>
                  <Text style={styles.historyBadgeText}>
                    {m.nivelVisual === 'preescolar'
                      ? `${'⭐'.repeat(m.estrellasPreescolar ?? 2)}`
                      : `${m.porcentaje} (${m.escalaNicaragua})`}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Botón Reiniciar Datos Demo */}
        <Pressable
          onPress={() => {
            soundService.play('tap');
            setResetModalVisible(true);
          }}
          style={({ pressed }) => [
            styles.resetButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="refresh" size={20} color={COLORS.retry} />
          <Text style={styles.resetButtonText}>
            Reiniciar datos de la demo
          </Text>
        </Pressable>
      </ScrollView>

      {/* Modal Confirmar Reinicio */}
      <Modal
        visible={resetModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setResetModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Ionicons name="refresh-circle" size={44} color={COLORS.retry} />
            <Text style={styles.modalTitle}>¿Reiniciar datos de la demo?</Text>
            <Text style={styles.modalBody}>
              Se borrará el progreso en vivo del Estudiante Demo y se restaurarán
              los 3 estudiantes de ejemplo iniciales.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setResetModalVisible(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmReset}
                style={styles.modalConfirmBtn}
              >
                <Text style={styles.modalConfirmText}>Sí, reiniciar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  studentStrip: {
    gap: 10,
    paddingVertical: 2,
  },
  studentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 56,
  },
  studentChipSelected: {
    borderColor: COLORS.purple,
    backgroundColor: COLORS.purpleSoft,
  },
  studentAvatar: {
    fontSize: 24,
  },
  studentName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  studentNameSelected: {
    color: COLORS.purple,
  },
  studentMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: 14,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bigAvatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigAvatarEmoji: {
    fontSize: 28,
  },
  summaryTitles: {
    flex: 1,
  },
  studentFullName: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  studentGradeText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  emptyBox: {
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  goPlayButton: {
    marginTop: 4,
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  goPlayText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  evalBox: {
    gap: 10,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiTile: {
    flex: 1,
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  kpiStars: {
    fontSize: 22,
  },
  kpiValueGreen: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.success,
  },
  kpiScore: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.primary,
  },
  kpiScoreSub: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  scaleTile: {
    flex: 1.3,
    borderRadius: RADIUS.md,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleCode: {
    fontSize: 24,
    fontWeight: '900',
  },
  scaleName: {
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  attemptsSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  attemptsSplitText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: 10,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cardSub: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  subjectList: {
    gap: 12,
    marginTop: 4,
  },
  subjectRow: {
    gap: 5,
  },
  subjectTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subjectLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subjectEmoji: {
    fontSize: 16,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subjectStat: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  barTrack: {
    height: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  subjectDetail: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  historyLeft: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  historyMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  historyBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  historyBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  resetButton: {
    minHeight: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.retrySoft,
    borderWidth: 1.5,
    borderColor: COLORS.retryBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  resetButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.retry,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.98 }],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 12,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  modalBody: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalConfirmBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.retry,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
