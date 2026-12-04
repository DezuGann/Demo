import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { MessageCircleHeart, ShieldCheck, Wind, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BreathingCircle } from '@/components/BreathingCircle';
import { BroteMascot } from '@/components/BroteMascot';
import { getUserProfile } from '@/services/storage';
import { UserProfile } from '@/types';

export default function PanicModalScreen() {
  const router = useRouter();
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [brakeSeconds, setBrakeSeconds] = useState(5);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    getUserProfile().then(setProfile);
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (phase !== 1) return;
    if (brakeSeconds <= 0) {
      setPhase(2);
      return;
    }
    const t = setTimeout(() => setBrakeSeconds((s) => s - 1), 1000);
    const handleBreathingComplete = useCallback(() => {
    setPhase(3);
  }, []);

  return () => clearTimeout(t);
  }, [phase, brakeSeconds]);

  const handleBreathingComplete = useCallback(() => {
    setPhase(3);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Text style={styles.phasePill}>Paso {phase} de 3</Text>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <X size={20} color="#94A3B8" />
        </Pressable>
      </View>

      {phase === 1 && (
        <View style={styles.centerStage}>
          <BroteMascot mood="calm" size={76} message="Quédate conmigo estos segundos..." />
          <View style={styles.brakeBadge}>
            <Text style={styles.brakeCount}>{brakeSeconds}</Text>
          </View>
          <Text style={styles.title}>Detente un momento</Text>
          <Text style={styles.subtitle}>
            El impulso de escribirle o revisar sus redes dura solo unos minutos. No tomes una decisión
            en medio de la ansiedad.
          </Text>
          <Pressable onPress={() => setPhase(2)} style={styles.skipLink}>
            <Text style={styles.skipText}>Ir directo a respirar</Text>
          </Pressable>
        </View>
      )}

      {phase === 2 && (
        <View style={styles.centerStage}>
          <Wind size={28} color="#38BDF8" />
          <Text style={styles.title}>Regula tu respiración</Text>
          <Text style={styles.subtitle}>
            Sigue el ritmo del círculo durante 60 segundos para bajar la activación.
          </Text>

          <BreathingCircle durationSeconds={60} onComplete={handleBreathingComplete} />

          <Pressable onPress={() => setPhase(3)} style={styles.skipLink}>
            <Text style={styles.skipText}>Saltar a mis motivos</Text>
          </Pressable>
        </View>
      )}

      {phase === 3 && (
        <ScrollView contentContainerStyle={styles.anchorContainer}>
          <ShieldCheck size={34} color="#34D399" />
          <Text style={styles.title}>Recuerda por qué elegiste soltar</Text>
          <Text style={styles.subtitle}>
            Esto fue lo que tú mismo escribiste cuando decidiste proteger tu paz:
          </Text>

          <View style={styles.reasonsBox}>
            {(profile?.reasons_to_leave?.length ? profile.reasons_to_leave : [
              'Mereces tranquilidad y claridad emocional.',
              'Escribirle ahora reiniciará la ansiedad que ya estás superando.',
            ]).map((reason, idx) => (
              <View key={idx} style={styles.reasonCard}>
                <Text style={styles.reasonText}>• {reason}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <Pressable onPress={() => router.back()} style={styles.calmBtn}>
              <Text style={styles.calmBtnText}>Ya me siento más tranquilo</Text>
            </Pressable>

            <Pressable
              onPress={() => router.replace('/(tabs)/chat')}
              style={styles.aiBtn}>
              <MessageCircleHeart size={18} color="#38BDF8" />
              <Text style={styles.aiBtnText}>Hablar con el Asistente IA</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#020617' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  phasePill: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerStage: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  brakeBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: '#38BDF8',
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brakeCount: {
    color: '#F8FAFC',
    fontSize: 40,
    fontWeight: '800',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  skipLink: { paddingVertical: 10, paddingHorizontal: 16 },
  skipText: { color: '#64748B', fontSize: 13, textDecorationLine: 'underline' },
  anchorContainer: {
    padding: 24,
    alignItems: 'center',
    gap: 16,
    paddingBottom: 40,
  },
  reasonsBox: { width: '100%', gap: 10, marginTop: 4 },
  reasonCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
  },
  reasonText: { color: '#E2E8F0', fontSize: 15, lineHeight: 22 },
  actions: { width: '100%', gap: 12, marginTop: 10 },
  calmBtn: {
    backgroundColor: '#34D399',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  calmBtnText: { color: '#022C22', fontSize: 16, fontWeight: '700' },
  aiBtn: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#38BDF8',
    paddingVertical: 15,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  aiBtnText: { color: '#38BDF8', fontSize: 15, fontWeight: '600' },
});
