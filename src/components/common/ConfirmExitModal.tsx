import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../../theme/theme';

interface ConfirmExitModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirmExit: () => void;
}

export const ConfirmExitModal: React.FC<ConfirmExitModalProps> = ({
  visible,
  onCancel,
  onConfirmExit,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Ionicons name="pause-circle" size={44} color={COLORS.warning} />
          </View>
          <Text style={styles.title}>¿Salir de la misión?</Text>
          <Text style={styles.body}>
            Si regresas ahora, el avance de esta misión no se guardará todavía.
          </Text>

          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [
                styles.stayButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="play" size={20} color="#FFFFFF" />
              <Text style={styles.stayText}>Seguir jugando</Text>
            </Pressable>

            <Pressable
              onPress={onConfirmExit}
              style={({ pressed }) => [
                styles.exitButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="exit-outline" size={20} color={COLORS.retry} />
              <Text style={styles.exitText}>Salir</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  body: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
  stayButton: {
    minHeight: 54,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stayText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  exitButton: {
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
  exitText: {
    color: COLORS.retry,
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
