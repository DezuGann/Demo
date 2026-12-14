import {
  Silkscreen_400Regular,
  Silkscreen_700Bold,
  useFonts,
} from '@expo-google-fonts/silkscreen';
import { DarkTheme, Stack, ThemeProvider, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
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
  const router = useRouter();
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

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const route = response.notification.request.content.data?.route;
      if (typeof route === 'string') {
        router.push(route as '/(tabs)/chat');
      }
    });
    return () => sub.remove();
  }, [router]);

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
              <Stack.Screen
                name="streak"
                options={{ animation: 'slide_from_right' }}
              />
            </Stack>
            <BroteFloatingCompanion />
          </ThemeProvider>
        </MobileSimulatorWrapper>
      </BroteProvider>
    </SafeAreaProvider>
  );
}
