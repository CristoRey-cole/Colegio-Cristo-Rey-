import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PortraitShell } from '../components/common/PortraitShell';

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'web') return;

    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(() => {
      // Algunos dispositivos o modos multitarea pueden ignorar el bloqueo
    });
  }, []);

  return (
    <SafeAreaProvider>
      <PortraitShell>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />
      </PortraitShell>
    </SafeAreaProvider>
  );
}
