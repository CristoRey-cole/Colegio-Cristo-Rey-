import React, { useEffect } from 'react';
import { Platform, ViewStyle } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PortraitShell } from '../components/common/PortraitShell';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Evita rechazos no manejados si el entorno web no usa splash nativo
});

const rootProviderStyle: ViewStyle = {
  flex: 1,
  width: '100%',
  minHeight: Platform.OS === 'web' ? ('100vh' as unknown as number) : '100%',
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
  });

  useEffect(() => {
    if (Platform.OS === 'web') return;

    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(() => {
      // Algunos dispositivos o modos multitarea pueden ignorar el bloqueo
    });
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {
        // Ignorar si el splash ya fue ocultado
      });
    }
  }, [fontsLoaded, fontError]);

  return (
    <SafeAreaProvider style={rootProviderStyle}>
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
