import {
  Silkscreen_400Regular,
  Silkscreen_700Bold,
  useFonts,
} from '@expo-google-fonts/silkscreen';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BroteFloatingCompanion } from '@/components/BroteFloatingCompanion';
import { MobileSimulatorWrapper } from '@/components/MobileSimulatorWrapper';
import { Colors } from '@/constants/theme';
import { BroteProvider } from '@/context/BroteContext';
import { applyGlobalPixelFont } from '@/utils/applyPixelTheme';

const OverItTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.bgBase,
    card: Colors.bgSurface,
    text: Colors.textPrimary,
    border: Colors.borderSubtle,
    primary: Colors.accentCalm,
    notification: Colors.accentAlert,
  },
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Silkscreen_400Regular,
    Silkscreen_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      applyGlobalPixelFont();
      SplashScreen.hideAsync().catch(() => { });
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <BroteProvider>
        <MobileSimulatorWrapper>
          <ThemeProvider value={OverItTheme}>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(onboarding)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="panic-modal"
                options={{ presentation: 'fullScreenModal', animation: 'fade' }}
              />
            </Stack>
            <BroteFloatingCompanion />
          </ThemeProvider>
        </MobileSimulatorWrapper>
      </BroteProvider>
    </SafeAreaProvider>
  );
}
