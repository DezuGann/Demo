import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { MessageCircleHeart, PhoneCall, ShieldCheck, Wind, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BreathingCircle } from '@/components/BreathingCircle';
import { BroteMascot } from '@/components/BroteMascot';
import { EmergencyHelpModal } from '@/components/EmergencyHelpModal';
import { RetroButton, RetroCard, TagChip } from '@/components/ui';
import { Colors, PIXEL_FONT_BOLD, Radius, Spacing, Typography } from '@/constants/theme';
import { getStreakProgress, getUserProfile } from '@/services/storage';
import { StreakRewardProgress, UserProfile } from '@/types';

export default function PanicModalScreen() {
  const router = useRouter();
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [brakeSeconds, setBrakeSeconds] = useState(5);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [emergencyVisible, setEmergencyVisible] = useState(false);
  const [streakProgress, setStreakProgress] = useState<StreakRewardProgress | null>(null);

  useEffect(() => {
    Promise.all([getUserProfile(), getStreakProgress()]).then(([p, s]) => {
      setProfile(p);
      setStreakProgress(s);
    });
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (phase !== 1) return;
    const t = setTimeout(() => {
      if (brakeSeconds <= 1) {
        setBrakeSeconds(0);
        setPhase(2);
      } else {
        setBrakeSeconds((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [phase, brakeSeconds]);

  const handleBreathingComplete = useCallback(() => {
    setPhase(3);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TagChip variant="pixel" size="sm">
          PASO {phase} DE 3
        </TagChip>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}>
          <X size={18} color={Colors.textSecondary} />
        </Pressable>
      </View>

      {phase === 1 && (
        <View style={styles.centerStage}>
          <BroteMascot mood="alert" size={88} message="Espera! Quedate conmigo estos segundos..." />
          <View style={styles.brakeBadge}>
            <Text style={styles.brakeCount}>{brakeSeconds}</Text>
          </View>
          <Text style={styles.title}>Detente un momento</Text>
          <Text style={styles.subtitle}>
            El impulso de escribirle o revisar sus redes dura solo unos minutos. No tomes una decisión
            en medio de la ansiedad.
          </Text>
          <RetroButton variant="ghost" size="sm" onPress={() => setPhase(2)}>
            Ir directo a respirar
          </RetroButton>
        </View>
      )}

      {phase === 2 && (
        <View style={styles.centerStage}>
          <View style={styles.phaseIconWrap}>
            <Wind size={24} color={Colors.accentInfo} />
          </View>
          <Text style={styles.title}>Regula tu respiración</Text>
          <Text style={styles.subtitle}>
            Sigue el ritmo del círculo durante 60 segundos para bajar la activación.
          </Text>

          <BreathingCircle durationSeconds={60} onComplete={handleBreathingComplete} />

          <RetroButton variant="ghost" size="sm" onPress={() => setPhase(3)}>
            Saltar a mis motivos
          </RetroButton>
        </View>
      )}

      {phase === 3 && (
        <ScrollView contentContainerStyle={styles.anchorContainer}>
          <View style={[styles.phaseIconWrap, styles.anchorIconWrap]}>
            <ShieldCheck size={28} color={Colors.accentCalm} />
          </View>
          <Text style={styles.title}>Recuerda por qué elegiste soltar</Text>
          <Text style={styles.subtitle}>
            Esto fue lo que tú mismo escribiste cuando decidiste proteger tu paz:
          </Text>

          <View style={styles.reasonsBox}>
            {(profile?.reasons_to_leave?.length
              ? profile.reasons_to_leave
              : [
                  'Mereces tranquilidad y claridad emocional.',
                  'Escribirle ahora reiniciará la ansiedad que ya estás superando.',
                ]
            ).map((reason, idx) => (
              <RetroCard key={idx} variant="elevated" padding="md">
                <Text style={styles.reasonText}>{reason}</Text>
              </RetroCard>
            ))}
          </View>

          <View style={styles.actions}>
            <RetroButton variant="primary" size="lg" fullWidth onPress={() => router.back()}>
              Ya me siento más tranquilo
            </RetroButton>

            <RetroButton
              variant="secondary"
              size="lg"
              fullWidth
              onPress={() => router.replace('/(tabs)/chat')}
              leftIcon={<MessageCircleHeart size={18} color={Colors.accentCalm} />}>
              Hablar con el Asistente IA
            </RetroButton>

            <RetroButton
              variant="ghost"
              size="md"
              fullWidth
              onPress={() => setEmergencyVisible(true)}
              leftIcon={<PhoneCall size={16} color={Colors.accentAlert} />}>
              Necesito ayuda profesional ahora
            </RetroButton>
          </View>
        </ScrollView>
      )}

      <EmergencyHelpModal
        visible={emergencyVisible}
        onClose={() => setEmergencyVisible(false)}
        trustedContactName={streakProgress?.trustedContactName}
        trustedContactPhone={streakProgress?.trustedContactPhone}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgSurface,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  centerStage: {
    flex: 1,
    paddingHorizontal: Spacing.five,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
  },
  phaseIconWrap: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentInfoSoft,
    borderWidth: 1,
    borderColor: Colors.accentInfoBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  anchorIconWrap: {
    backgroundColor: Colors.accentCalmSoft,
    borderColor: Colors.accentCalmBorder,
  },
  brakeBadge: {
    width: 92,
    height: 92,
    borderRadius: Radius.xl,
    borderWidth: 2,
    borderColor: Colors.accentInfo,
    backgroundColor: Colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brakeCount: {
    fontFamily: PIXEL_FONT_BOLD,
    color: Colors.textPrimary,
    fontSize: 36,
  },
  title: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 26,
  },
  subtitle: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  anchorContainer: {
    padding: Spacing.five,
    alignItems: 'center',
    gap: Spacing.four,
    paddingBottom: Spacing.seven,
  },
  reasonsBox: {
    width: '100%',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  reasonText: {
    ...Typography.bodyMD,
    color: Colors.textPrimary,
  },
  actions: {
    width: '100%',
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
});
