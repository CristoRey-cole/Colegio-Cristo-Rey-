import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../../theme/theme';
import { soundService } from '../../services/soundService';

interface SoundToggleButtonProps {
  compact?: boolean;
}

export const SoundToggleButton: React.FC<SoundToggleButtonProps> = ({
  compact = false,
}) => {
  const [muted, setMuted] = useState(soundService.isMuted());

  useEffect(() => {
    return soundService.subscribe(setMuted);
  }, []);

  const handleToggle = () => {
    soundService.toggleMute();
  };

  return (
    <Pressable
      onPress={handleToggle}
      accessibilityRole="button"
      accessibilityLabel={muted ? 'Activar sonido' : 'Silenciar sonido'}
      style={({ pressed }) => [
        styles.button,
        muted ? styles.buttonMuted : styles.buttonActive,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons
        name={muted ? 'volume-mute' : 'volume-high'}
        size={20}
        color={muted ? COLORS.textMuted : COLORS.primary}
      />
      {!compact && (
        <Text style={[styles.label, muted && styles.labelMuted]}>
          {muted ? 'Sin sonido' : 'Sonido'}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
  },
  buttonActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: '#BFDBFE',
  },
  buttonMuted: {
    backgroundColor: COLORS.surfaceSoft,
    borderColor: COLORS.border,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  labelMuted: {
    color: COLORS.textMuted,
  },
});
