import React, { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { COLORS, RADIUS, SPACING } from '../theme/theme';
import { SoundToggleButton } from '../components/common/SoundToggleButton';
import { soundService } from '../services/soundService';
import { storageService } from '../services/storageService';
import { NivelVisual } from '../types/game';

const DEMO_PIN = '1234';

export const HomeScreen: React.FC = () => {
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const navLockRef = useRef(false);

  const runWithDebounce = (fn: () => void | Promise<void>) => {
    if (navLockRef.current) return;
    navLockRef.current = true;
    setTimeout(() => {
      navLockRef.current = false;
    }, 450);
    void fn();
  };

  const handleEnterStudent = (nivelInicial?: NivelVisual) => {
    runWithDebounce(async () => {
      soundService.unlock();
      soundService.play('tap');
      if (nivelInicial) {
        await storageService.setSelectedNivel(nivelInicial);
      }
      router.push('/student');
    });
  };

  const handleOpenTeacherPin = () => {
    soundService.unlock();
    soundService.play('tap');
    setPinInput('');
    setPinError(false);
    setPinModalVisible(true);
  };

  const handlePressDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    soundService.play('tap');
    const next = pinInput + digit;
    setPinInput(next);
    setPinError(false);

    if (next.length === 4) {
      if (next === DEMO_PIN) {
        soundService.play('success');
        setPinModalVisible(false);
        router.push('/teacher');
      } else {
        soundService.play('retry');
        setPinError(true);
        setTimeout(() => setPinInput(''), 420);
      }
    }
  };

  const handleDirectTeacherAccess = () => {
    soundService.play('success');
    setPinModalVisible(false);
    router.push('/teacher');
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Cabecera */}
      <View style={styles.topRow}>
        <View style={styles.regionPill}>
          <Text style={styles.regionEmoji}>🇳🇮</Text>
          <Text style={styles.regionText}>Nicaragua · Demo Escolar</Text>
        </View>
        <SoundToggleButton />
      </View>

      {/* Hero */}
      <View style={styles.heroCard}>
        <View style={styles.logoRow}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🦜</Text>
          </View>
          <View style={styles.heroTitles}>
            <Text style={styles.appName}>Cristo Rey</Text>
            <Text style={styles.appTagline}>
              Microaprendizaje interdisciplinario
            </Text>
          </View>
        </View>
        <Text style={styles.heroDescription}>
          Misiones breves de 2 a 4 minutos para niños de 5 a 12 años que combinan
          Matemáticas, Lengua, Ciencias, Historia y Estudios Sociales.
        </Text>
      </View>

      {/* Sección Perfiles Demo */}
      <Text style={styles.sectionLabel}>Elige un perfil para la demo</Text>

      {/* Perfil Estudiante */}
      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={[styles.avatarBox, { backgroundColor: COLORS.primarySoft }]}>
            <Text style={styles.avatarEmoji}>🎒</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileTitle}>Perfil Estudiante</Text>
            <Text style={styles.profileSubtitle}>
              Demo Alumno · Cambia entre Preescolar y Primaria
            </Text>
          </View>
        </View>

        <View style={styles.quickLevelRow}>
          <Pressable
            onPress={() => handleEnterStudent('preescolar')}
            style={({ pressed }) => [
              styles.levelChipButton,
              styles.preescolarChip,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.chipEmoji}>🧸</Text>
            <View>
              <Text style={styles.chipTitle}>Preescolar</Text>
              <Text style={styles.chipMeta}>5–6 años</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => handleEnterStudent('primaria')}
            style={({ pressed }) => [
              styles.levelChipButton,
              styles.primariaChip,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.chipEmoji}>🧭</Text>
            <View>
              <Text style={styles.chipTitle}>Primaria</Text>
              <Text style={styles.chipMeta}>7–12 años</Text>
            </View>
          </Pressable>
        </View>

        <Pressable
          onPress={() => handleEnterStudent()}
          style={({ pressed }) => [
            styles.primaryActionButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="play-circle" size={24} color="#FFFFFF" />
          <Text style={styles.primaryActionText}>Entrar como Estudiante</Text>
        </Pressable>
      </View>

      {/* Perfil Docente */}
      <View style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={[styles.avatarBox, { backgroundColor: COLORS.purpleSoft }]}>
            <Text style={styles.avatarEmoji}>👩‍🏫</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileTitle}>Perfil Docente</Text>
            <Text style={styles.profileSubtitle}>
              Demo Profesor · Reportes AA/AS/AF/AI y progreso en vivo
            </Text>
          </View>
        </View>

        <View style={styles.teacherHighlights}>
          <View style={styles.highlightPill}>
            <Ionicons name="people" size={14} color={COLORS.purple} />
            <Text style={styles.highlightText}>3 alumnos demo + en vivo</Text>
          </View>
          <View style={styles.highlightPill}>
            <Ionicons name="lock-open-outline" size={14} color={COLORS.purple} />
            <Text style={styles.highlightText}>PIN demo: 1234</Text>
          </View>
        </View>

        <Pressable
          onPress={handleOpenTeacherPin}
          style={({ pressed }) => [
            styles.teacherActionButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="stats-chart" size={22} color="#FFFFFF" />
          <Text style={styles.primaryActionText}>Abrir Panel Docente</Text>
        </Pressable>
      </View>

      <Text style={styles.footerNote}>
        100% offline · Guardado local en dispositivo · Vista vertical
      </Text>

      {/* Modal PIN rápido para Demo Docente */}
      <Modal
        visible={pinModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPinModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalTop}>
              <Text style={styles.modalTitle}>Acceso Docente</Text>
              <Pressable
                onPress={() => setPinModalVisible(false)}
                style={styles.closeIcon}
                accessibilityLabel="Cerrar"
              >
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.pinHint}>
              Ingresa el PIN visible para la demo:{' '}
              <Text style={styles.pinCodeBadge}>{DEMO_PIN}</Text>
            </Text>

            <View style={styles.pinDotsRow}>
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < pinInput.length;
                return (
                  <View
                    key={idx}
                    style={[
                      styles.pinDotBox,
                      filled && styles.pinDotFilled,
                      pinError && styles.pinDotError,
                    ]}
                  >
                    <Text style={styles.pinDotText}>
                      {filled ? '●' : ''}
                    </Text>
                  </View>
                );
              })}
            </View>

            {pinError && (
              <Text style={styles.pinErrorText}>
                PIN incorrecto. Usa 1234 para la demo.
              </Text>
            )}

            <View style={styles.keypad}>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <Pressable
                  key={digit}
                  onPress={() => handlePressDigit(digit)}
                  style={({ pressed }) => [
                    styles.keyButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.keyText}>{digit}</Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => setPinInput((prev) => prev.slice(0, -1))}
                style={({ pressed }) => [
                  styles.keyButton,
                  styles.keySecondary,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name="backspace-outline"
                  size={22}
                  color={COLORS.textSecondary}
                />
              </Pressable>
              <Pressable
                onPress={() => handlePressDigit('0')}
                style={({ pressed }) => [
                  styles.keyButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.keyText}>0</Text>
              </Pressable>
              <Pressable
                onPress={handleDirectTeacherAccess}
                style={({ pressed }) => [
                  styles.keyButton,
                  styles.keyDirect,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="checkmark" size={24} color="#FFFFFF" />
              </Pressable>
            </View>

            <Pressable
              onPress={handleDirectTeacherAccess}
              style={({ pressed }) => [
                styles.directButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="flash" size={18} color={COLORS.purple} />
              <Text style={styles.directButtonText}>
                Entrar directo con PIN 1234
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  regionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  regionEmoji: {
    fontSize: 16,
  },
  regionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: '#DBEAFE',
    gap: 10,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: COLORS.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.successBorder,
  },
  logoEmoji: {
    fontSize: 32,
  },
  heroTitles: {
    flex: 1,
  },
  appName: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  appTagline: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  heroDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: 12,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 30,
  },
  profileInfo: {
    flex: 1,
  },
  profileTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  profileSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  quickLevelRow: {
    flexDirection: 'row',
    gap: 10,
  },
  levelChipButton: {
    flex: 1,
    minHeight: 60,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
  },
  preescolarChip: {
    backgroundColor: '#FEF9C3',
    borderColor: '#FDE047',
  },
  primariaChip: {
    backgroundColor: COLORS.secondarySoft,
    borderColor: '#7DD3FC',
  },
  chipEmoji: {
    fontSize: 24,
  },
  chipTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  chipMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  primaryActionButton: {
    minHeight: 54,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  teacherActionButton: {
    minHeight: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.purple,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  teacherHighlights: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.purpleSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  highlightText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.purple,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.88,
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
    gap: 14,
  },
  modalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeIcon: {
    padding: 4,
  },
  pinHint: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  pinCodeBadge: {
    fontWeight: '900',
    color: COLORS.purple,
  },
  pinDotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  pinDotBox: {
    width: 48,
    height: 52,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinDotFilled: {
    borderColor: COLORS.purple,
    backgroundColor: COLORS.purpleSoft,
  },
  pinDotError: {
    borderColor: COLORS.retry,
    backgroundColor: COLORS.retrySoft,
  },
  pinDotText: {
    fontSize: 20,
    color: COLORS.purple,
  },
  pinErrorText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.retry,
    textAlign: 'center',
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  keyButton: {
    width: '29%',
    minHeight: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keySecondary: {
    backgroundColor: '#F1F5F9',
  },
  keyDirect: {
    backgroundColor: COLORS.purple,
    borderColor: COLORS.purple,
  },
  keyText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  directButton: {
    minHeight: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.purpleSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  directButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.purple,
  },
});
