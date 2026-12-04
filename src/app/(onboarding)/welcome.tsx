import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ArrowRight, Lock, ShieldCheck, Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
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
import { signInWithGoogle } from '@/services/supabase';

export default function WelcomeLoginScreen() {
  const router = useRouter();
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleGooglePress = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setLoadingGoogle(true);
    setNotice(null);
    try {
      const result = await signInWithGoogle();
      if (result.ok) {
        router.replace('/(onboarding)');
      } else {
        setNotice(result.error ?? 'No se pudo iniciar sesión con Google.');
      }
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleAnonymousPress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    router.replace('/(onboarding)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.badge}>
          <Sparkles size={14} color="#38BDF8" />
          <Text style={styles.badgeText}>OVER IT • MODO PIXEL</Text>
        </View>

        <View style={styles.heroCard}>
          <BroteMascot mood="welcome" size={96} />
          <Text style={styles.heroTitle}>Tu espacio seguro para soltar</Text>
          <Text style={styles.heroSubtitle}>
            Un día a la vez, sin presiones. Lleva tu contador de Contacto Cero, calma los impulsos
            y guarda tu proceso en privado.
          </Text>
        </View>

        <View style={styles.actionsBox}>
          <Pressable
            onPress={handleGooglePress}
            disabled={loadingGoogle}
            style={styles.googleBtn}>
            {loadingGoogle ? (
              <ActivityIndicator color="#0F172A" />
            ) : (
              <>
                <View style={styles.googleDot}>
                  <Text style={styles.googleG}>G</Text>
                </View>
                <Text style={styles.googleBtnText}>Continuar con Google</Text>
              </>
            )}
          </Pressable>

          <Pressable onPress={handleAnonymousPress} style={styles.anonBtn}>
            <Text style={styles.anonBtnText}>Continuar sin cuenta (Anónimo)</Text>
            <ArrowRight size={16} color="#38BDF8" />
          </Pressable>

          {notice && (
            <View style={styles.noticeBox}>
              <Text style={styles.noticeText}>{notice}</Text>
            </View>
          )}
        </View>

        <View style={styles.trustRow}>
          <View style={styles.trustItem}>
            <ShieldCheck size={15} color="#34D399" />
            <Text style={styles.trustText}>100% privado</Text>
          </View>
          <View style={styles.trustItem}>
            <Lock size={15} color="#38BDF8" />
            <Text style={styles.trustText}>Funciona offline</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1120' },
  container: {
    flexGrow: 1,
    padding: 22,
    justifyContent: 'space-between',
    gap: 20,
  },
  badge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: { color: '#38BDF8', fontSize: 10 },
  heroCard: {
    backgroundColor: '#111827',
    borderWidth: 2,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    gap: 14,
  },
  pixelAvatarBox: {
    width: 84,
    height: 84,
    borderRadius: 14,
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pixelEmoji: { fontSize: 40 },
  heroTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
  },
  heroSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 20,
  },
  actionsBox: { gap: 12 },
  googleBtn: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  googleDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleG: { color: '#38BDF8', fontSize: 13 },
  googleBtnText: { color: '#0F172A', fontSize: 13 },
  anonBtn: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#38BDF8',
  },
  anonBtnText: { color: '#38BDF8', fontSize: 12 },
  noticeBox: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  noticeText: { color: '#FDE68A', fontSize: 11, lineHeight: 17, textAlign: 'center' },
  trustRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    paddingBottom: 6,
  },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustText: { color: '#64748B', fontSize: 10 },
});
