import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BroteMascot } from '@/components/BroteMascot';
import { RetroButton, RetroCard, TagChip } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useBrote } from '@/context/BroteContext';
import {
  ConnectedGoogleInfo,
  extractGoogleInfoFromUser,
  getConnectedGoogleUser,
  signInWithGoogle,
  supabase,
} from '@/services/supabase';

function getInitialUrlError(): string | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const urlErr =
    params.get('error_description') ||
    hashParams.get('error_description') ||
    params.get('error') ||
    hashParams.get('error');
  return urlErr ? `No se pudo conectar con Google: ${urlErr}` : null;
}

export default function WelcomeLoginScreen() {
  const router = useRouter();
  const { think } = useBrote();
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [googleUser, setGoogleUser] = useState<ConnectedGoogleInfo>({ connected: false });
  const [connectionError, setConnectionError] = useState<string | null>(getInitialUrlError);

  useEffect(() => {
    let active = true;

    const applyUserInfo = (info: ConnectedGoogleInfo) => {
      if (!active) return;
      setGoogleUser(info);
      if (info.connected) {
        setConnectionError(null);
        const name = info.firstName || 'Viajero';
        think(`Bienvenido, ${name}! Tu cuenta de Google ya esta conectada.`, 'proud', 5000);
      }
    };

    getConnectedGoogleUser()
      .then(applyUserInfo)
      .catch((err) => {
        if (!active) return;
        setConnectionError(
          err instanceof Error ? err.message : 'Error verificando la sesión de Google.'
        );
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    const sub = supabase?.auth.onAuthStateChange((_event, session) => {
      applyUserInfo(extractGoogleInfoFromUser(session?.user));
      if (active) setCheckingSession(false);
    });

    return () => {
      active = false;
      sub?.data.subscription.unsubscribe();
    };
  }, [think]);

  const handleGooglePress = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setLoadingGoogle(true);
    setConnectionError(null);
    think('Abriendo ventana segura de Google. Esperamos aqui...', 'thinking', 12000);
    try {
      const result = await signInWithGoogle();
      if (result.ok) {
        if (Platform.OS !== 'web') {
          router.replace('/(onboarding)');
        }
      } else {
        setConnectionError(result.error ?? 'No se pudo iniciar sesión con Google.');
        think('Hubo un problema al conectar con Google. Revisa el aviso.', 'alert', 4500);
      }
    } catch (err) {
      setConnectionError(
        err instanceof Error ? err.message : 'Fallo de conexión con Google.'
      );
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleContinueConnected = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    router.replace('/(onboarding)');
  };

  const handleAnonymousPress = () => {
    router.replace('/(onboarding)');
  };

  const displayFirstName = googleUser.firstName ?? 'Viajero';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <TagChip
            variant={googleUser.connected ? 'calm' : connectionError ? 'alert' : 'pixel'}
            size="sm"
            leftIcon={
              googleUser.connected ? (
                <CheckCircle2 size={12} color={Colors.accentCalm} />
              ) : connectionError ? (
                <AlertCircle size={12} color={Colors.accentAlert} />
              ) : (
                <Sparkles size={12} color={Colors.accentCalm} />
              )
            }>
            {googleUser.connected
              ? 'GOOGLE CONECTADO'
              : connectionError
                ? 'CONEXIÓN FALLIDA'
                : 'OVER IT • REFUGIO NOCTURNO'}
          </TagChip>
        </View>

        <RetroCard variant="pixel" padding="lg" style={styles.heroCard}>
          <View style={styles.heroInner}>
            <BroteMascot
              mood={
                loadingGoogle
                  ? 'thinking'
                  : googleUser.connected
                    ? 'proud'
                    : connectionError
                      ? 'alert'
                      : 'welcome'
              }
              size={96}
              message={
                loadingGoogle
                  ? 'Completa tu acceso en la ventana de Google...'
                  : googleUser.connected
                    ? `Bienvenido ${displayFirstName}! Listo para empezar juntos.`
                    : undefined
              }
            />
            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>
                {loadingGoogle
                  ? 'Esperando a Google...'
                  : googleUser.connected
                    ? `Bienvenido, ${displayFirstName}`
                    : 'Tu espacio seguro para soltar'}
              </Text>
              <Text style={styles.heroSubtitle}>
                {loadingGoogle
                  ? 'Inicia sesión en la ventana emergente. Esta pantalla se actualizará automáticamente al terminar.'
                  : googleUser.connected
                    ? `Sesión activa (${googleUser.email ?? 'Google'}). Tu progreso se respaldará en la nube.`
                    : 'Un día a la vez, sin presiones. Lleva tu contador de Contacto Cero, calma los impulsos y guarda tu proceso en privado.'}
              </Text>
            </View>
          </View>
        </RetroCard>

        <View style={styles.actionsBox}>
          {checkingSession ? (
            <View style={styles.checkingRow}>
              <ActivityIndicator size="small" color={Colors.accentCalm} />
              <Text style={styles.checkingText}>Verificando sesión...</Text>
            </View>
          ) : loadingGoogle ? (
            <RetroCard variant="elevated" padding="md">
              <View style={styles.waitingInner}>
                <ActivityIndicator size="small" color={Colors.accentCalm} />
                <Text style={styles.waitingTitle}>Esperando confirmación de Google</Text>
                <Text style={styles.waitingSub}>
                  Elige tu cuenta en la ventana emergente para continuar.
                </Text>
              </View>
            </RetroCard>
          ) : googleUser.connected ? (
            <RetroCard variant="elevated" padding="md" style={styles.connectedCard}>
              <View style={styles.connectedInner}>
                <View style={styles.connectedRow}>
                  <CheckCircle2 size={20} color={Colors.accentCalm} />
                  <View style={styles.connectedTextCol}>
                    <Text style={styles.connectedTitle}>Google conectado</Text>
                    <Text style={styles.connectedSub}>
                      {googleUser.displayName ?? googleUser.email}
                    </Text>
                  </View>
                </View>

                <RetroButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  onPress={handleContinueConnected}
                  rightIcon={<ArrowRight size={16} color={Colors.textInverse} />}>
                  Continuar como {displayFirstName}
                </RetroButton>
              </View>
            </RetroCard>
          ) : (
            <>
              <Pressable
                onPress={handleGooglePress}
                disabled={loadingGoogle}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.googleBtn,
                  pressed && styles.googlePressed,
                  loadingGoogle && styles.googleDisabled,
                ]}>
                {loadingGoogle ? (
                  <ActivityIndicator color={Colors.textInverse} />
                ) : (
                  <>
                    <View style={styles.googleDot}>
                      <Text style={styles.googleG}>G</Text>
                    </View>
                    <Text style={styles.googleBtnText}>Continuar con Google</Text>
                  </>
                )}
              </Pressable>

              <RetroButton
                variant="secondary"
                size="lg"
                fullWidth
                haptic="light"
                onPress={handleAnonymousPress}
                rightIcon={<ArrowRight size={16} color={Colors.accentCalm} />}>
                Continuar sin cuenta
              </RetroButton>
            </>
          )}

          {connectionError ? (
            <RetroCard variant="elevated" padding="sm" style={styles.errorCard}>
              <View style={styles.errorRow}>
                <AlertCircle size={16} color={Colors.accentAlert} />
                <Text style={styles.errorText}>{connectionError}</Text>
              </View>
            </RetroCard>
          ) : null}
        </View>

        <View style={styles.trustRow}>
          <View style={styles.trustItem}>
            <ShieldCheck size={14} color={Colors.accentCalm} />
            <Text style={styles.trustText}>100% privado</Text>
          </View>
          <View style={styles.trustDot} />
          <View style={styles.trustItem}>
            <Lock size={14} color={Colors.accentInfo} />
            <Text style={styles.trustText}>Funciona offline</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    justifyContent: 'space-between',
    gap: Spacing.five,
  },
  topRow: {
    alignItems: 'center',
  },
  heroCard: {
    width: '100%',
  },
  heroInner: {
    alignItems: 'center',
    gap: Spacing.four,
  },
  heroCopy: {
    gap: Spacing.two,
    alignItems: 'center',
  },
  heroTitle: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 26,
  },
  heroSubtitle: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  actionsBox: {
    gap: Spacing.three,
  },
  checkingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.four,
  },
  checkingText: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  waitingInner: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  waitingTitle: {
    ...Typography.displaySM,
    color: Colors.accentCalm,
    textAlign: 'center',
  },
  waitingSub: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  connectedCard: {
    borderColor: Colors.accentCalmBorder,
  },
  connectedInner: {
    gap: Spacing.three,
  },
  connectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  connectedTextCol: {
    flex: 1,
    gap: 2,
  },
  connectedTitle: {
    ...Typography.displaySM,
    color: Colors.accentCalm,
  },
  connectedSub: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  googleBtn: {
    minHeight: 54,
    backgroundColor: Colors.textPrimary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.borderAccent,
  },
  googlePressed: {
    opacity: 0.88,
    transform: [{ scale: 0.97 }],
  },
  googleDisabled: {
    opacity: Colors.disabledOpacity,
  },
  googleDot: {
    width: 24,
    height: 24,
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgBase,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleG: {
    ...Typography.displaySM,
    color: Colors.accentCalm,
  },
  googleBtnText: {
    ...Typography.displaySM,
    color: Colors.textInverse,
  },
  errorCard: {
    borderColor: Colors.accentAlertBorder,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  errorText: {
    ...Typography.bodySM,
    color: Colors.accentAlert,
    flex: 1,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingBottom: Spacing.one,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  trustDot: {
    width: 3,
    height: 3,
    borderRadius: Radius.full,
    backgroundColor: Colors.textMuted,
  },
  trustText: {
    ...Typography.bodyXS,
    color: Colors.textMuted,
  },
});
