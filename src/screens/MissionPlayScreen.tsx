import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { getMissionById } from '../data';
import {
  AttemptRecord,
  MissionResult,
} from '../types/game';
import {
  buildMissionResult,
  calculateChallengeScore,
  CHALLENGE_MAX_POINTS,
} from '../services/gradingService';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { COLORS, RADIUS, SPACING } from '../theme/theme';
import { QuizVisual } from '../components/games/QuizVisual';
import { EmparejarPares } from '../components/games/EmparejarPares';
import { ConstructorPalabras } from '../components/games/ConstructorPalabras';
import { ConfirmExitModal } from '../components/common/ConfirmExitModal';
import { SoundToggleButton } from '../components/common/SoundToggleButton';
import { MissionSummaryScreen } from './MissionSummaryScreen';

interface MissionPlayScreenProps {
  missionId: string;
}

export const MissionPlayScreen: React.FC<MissionPlayScreenProps> = ({
  missionId,
}) => {
  const mission = getMissionById(missionId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [records, setRecords] = useState<AttemptRecord[]>([]);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [completedResult, setCompletedResult] =
    useState<MissionResult | null>(null);

  const startedAtRef = useRef<number | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  if (!mission) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundTitle}>Misión no encontrada</Text>
        <Pressable
          onPress={() => router.replace('/student')}
          style={styles.backHomeBtn}
        >
          <Text style={styles.backHomeText}>Volver a misiones</Text>
        </Pressable>
      </View>
    );
  }

  if (completedResult) {
    return (
      <MissionSummaryScreen
        mission={mission}
        result={completedResult}
        onPlayAnother={() => router.replace('/student')}
        onGoHome={() => router.replace('/')}
      />
    );
  }

  const totalRetos = mission.retos.length;
  const currentChallenge = mission.retos[currentIndex];
  const progressPct = Math.round(((currentIndex + 1) / totalRetos) * 100);

  const handleSolvedChallenge = async (intentos: number) => {
    const score = calculateChallengeScore(intentos, CHALLENGE_MAX_POINTS);
    const nextRecord: AttemptRecord = {
      retoId: currentChallenge.id,
      materia: currentChallenge.materia,
      grado: currentChallenge.grado,
      tipo: currentChallenge.tipo,
      intentos,
      puntajeObtenido: score,
      puntajeMaximo: CHALLENGE_MAX_POINTS,
      primerIntento: intentos === 1,
    };

    const updatedRecords = [...records, nextRecord];
    setRecords(updatedRecords);

    if (currentIndex + 1 < totalRetos) {
      setCurrentIndex((prev) => prev + 1);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } else {
      const elapsedSec = Math.max(
        10,
        Math.round(
          (Date.now() - (startedAtRef.current ?? Date.now())) / 1000
        )
      );
      const result = buildMissionResult(mission, updatedRecords, elapsedSec);
      await storageService.saveLiveMissionResult(
        result,
        mission.nivelVisual,
        mission.grado
      );
      soundService.play('victory');
      setCompletedResult(result);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Cabecera de misión */}
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            soundService.play('tap');
            setExitModalVisible(true);
          }}
          style={({ pressed }) => [
            styles.exitIconButton,
            pressed && styles.pressed,
          ]}
          accessibilityLabel="Salir de la misión"
        >
          <Ionicons name="close" size={24} color={COLORS.textPrimary} />
        </Pressable>

        <View style={styles.progressWrap}>
          <View style={styles.progressLabels}>
            <Text style={styles.missionShortTitle} numberOfLines={1}>
              {mission.iconoEmoji} {mission.titulo}
            </Text>
            <Text style={styles.stepCounter}>
              Reto {currentIndex + 1}/{totalRetos}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPct}%`,
                  backgroundColor: mission.colorAcento,
                },
              ]}
            />
          </View>
        </View>

        <SoundToggleButton compact />
      </View>

      {/* Área de juego */}
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.gameContent}
        showsVerticalScrollIndicator={false}
      >
        {currentChallenge.tipo === 'QuizVisual' && (
          <QuizVisual
            key={currentChallenge.id}
            challenge={currentChallenge}
            nivel={mission.nivelVisual}
            onSolved={handleSolvedChallenge}
          />
        )}

        {currentChallenge.tipo === 'EmparejarPares' && (
          <EmparejarPares
            key={currentChallenge.id}
            challenge={currentChallenge}
            nivel={mission.nivelVisual}
            onSolved={handleSolvedChallenge}
          />
        )}

        {currentChallenge.tipo === 'ConstructorPalabras' && (
          <ConstructorPalabras
            key={currentChallenge.id}
            challenge={currentChallenge}
            nivel={mission.nivelVisual}
            onSolved={handleSolvedChallenge}
          />
        )}
      </ScrollView>

      <ConfirmExitModal
        visible={exitModalVisible}
        onCancel={() => {
          soundService.play('tap');
          setExitModalVisible(false);
        }}
        onConfirmExit={() => {
          soundService.play('tap');
          setExitModalVisible(false);
          router.replace('/student');
        }}
      />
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
    gap: 10,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
  },
  exitIconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressWrap: {
    flex: 1,
    gap: 5,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  missionShortTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  stepCounter: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  progressTrack: {
    height: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  scroll: {
    flex: 1,
  },
  gameContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  pressed: {
    opacity: 0.85,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    gap: 16,
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  backHomeBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
  },
  backHomeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
});
