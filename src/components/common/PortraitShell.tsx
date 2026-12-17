import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../theme/theme';
import { soundService } from '../../services/soundService';

interface PortraitShellProps {
  children: React.ReactNode;
}

const webFullHeight =
  Platform.OS === 'web' ? ('100vh' as unknown as number) : '100%';

export const PortraitShell: React.FC<PortraitShellProps> = ({ children }) => {
  const handleFirstInteraction = () => {
    soundService.unlock();
  };

  return (
    <View
      style={styles.outerBackdrop}
      onTouchStart={handleFirstInteraction}
      onPointerDown={handleFirstInteraction}
    >
      <SafeAreaView style={styles.phoneFrame} edges={['top', 'bottom']}>
        {children}
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  outerBackdrop: {
    flex: 1,
    width: '100%',
    minHeight: webFullHeight,
    backgroundColor:
      Platform.OS === 'web' ? COLORS.desktopBackdrop : COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    minHeight: webFullHeight,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.12,
          shadowRadius: 28,
        }
      : {}),
  },
});
