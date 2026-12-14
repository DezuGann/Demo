import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, Award, Bell, Lock, MessageCircleHeart, Trophy } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BroteMascot } from '@/components/BroteMascot';
import { PixelFlame } from '@/components/PixelFlame';
import { RetroButton, RetroCard, SectionHeader, TagChip } from '@/components/ui';
import {
  FLAME_LEVELS,
  getDailyMotivationalPhrase,
  getFlameLevel,
  getNextFlameLevel,
} from '@/constants/streakRewards';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useNoContactTimer } from '@/hooks/useNoContactTimer';
import {
  cancelNightlyBroteCheckIn,
  scheduleNightlyBroteCheckIn,
} from '@/services/notifications';
import {
  getStreakProgress,
  getUserProfile,
  saveStreakProgress,
  syncStreakMilestones,
} from '@/services/storage';
import { StreakRewardProgress, UserProfile } from '@/types';

const TIME_PRESETS = [
  { label: '9:00 PM', hour: 21, minute: 0 },
  { label: '10:30 PM', hour: 22, minute: 30 },
  { label: '11:30 PM', hour: 23, minute: 30 },
];

export default function StreakScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<StreakRewardProgress | null>(null);
  const [reminderFeedback, setReminderFeedback] = useState<string | null>(null);

  const timer = useNoContactTimer(profile?.no_contact_start);

  useFocusEffect(
    useCallback(() => {
      getUserProfile().then(async (loaded) => {
        setProfile(loaded);
        const days = loaded
          ? Math.max(
              0,
              Math.floor((Date.now() - new Date(loaded.no_contact_start).getTime()) / 86400000)
            )
          : 0;
        const synced = await syncStreakMilestones(days);
        setProgress(synced);
      });
    }, [])
  );

  const flameLevel = getFlameLevel(timer.days);
  const nextLevel = getNextFlameLevel(timer.days);
  const dailyPhrase = getDailyMotivationalPhrase(timer.days);
  const bestRecord = Math.max(progress?.bestStreakDays ?? 0, timer.days);

  const nextTargetProgress = nextLevel
    ? Math.min(
        100,
        Math.round(
          ((timer.days - flameLevel.minDays) /
            Math.max(1, nextLevel.minDays - flameLevel.minDays)) *
            100
        )
      )
    : 100;

  const updateReminder = async (enabled: boolean, hour: number, minute: number) => {
    const current = progress ?? (await getStreakProgress());
    const next: StreakRewardProgress = {
      ...current,
      reminderEnabled: enabled,
      reminderHour: hour,
      reminderMinute: minute,
    };
    await saveStreakProgress(next);
    setProgress(next);

    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }

    if (enabled) {
      const scheduled = await scheduleNightlyBroteCheckIn(hour, minute, timer.days);
      setReminderFeedback(
        Platform.OS === 'web'
          ? `Check-in configurado a las ${hour}:${String(minute).padStart(2, '0')} (notificación nativa en Android).`
          : scheduled
          ? `Brote te escribirá cada noche a las ${hour}:${String(minute).padStart(2, '0')}.`
          : 'Activa los permisos de notificación en tu teléfono para recibir el aviso.'
      );
    } else {
      await cancelNightlyBroteCheckIn();
      setReminderFeedback('Recordatorio nocturno desactivado.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={18} color={Colors.textSecondary} />
        </Pressable>
        <Text style={styles.topTitle}>Llama y Recompensas</Text>
        <View style={styles.backSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Escenario principal de la Llama */}
        <RetroCard variant="pixel" padding="lg">
          <View style={styles.flameStage}>
            <TagChip variant="warm" size="sm">
              NIVEL {flameLevel.levelNumber} • {flameLevel.name.toUpperCase()}
            </TagChip>

            <PixelFlame level={flameLevel} size={96} />

            <Text style={styles.daysBig}>
              {timer.days} {timer.days === 1 ? 'día' : 'días'} Contacto Cero
            </Text>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${nextTargetProgress}%`,
                    backgroundColor: flameLevel.secondaryColor,
                  },
                ]}
              />
            </View>

            <Text style={styles.nextHint}>
              {nextLevel
                ? `Siguiente evolución: ${nextLevel.name} (${nextLevel.minDays} días)`
                : '¡Alcanzaste la evolución máxima!'}
            </Text>

            <View style={styles.recordPill}>
              <Trophy size={14} color={Colors.accentWarm} />
              <Text style={styles.recordText}>Récord histórico: {bestRecord} días</Text>
            </View>
          </View>
        </RetroCard>

        <BroteMascot
          compact
          size={56}
          mood={flameLevel.broteMood}
          message={dailyPhrase}
        />

        {/* Check-in nocturno de Brote */}
        <RetroCard variant="default" padding="md">
          <View style={styles.reminderBox}>
            <View style={styles.reminderHeader}>
              <View style={styles.rowCenter}>
                <Bell size={16} color={Colors.accentCalm} />
                <Text style={styles.cardTitle}>Check-in nocturno de Brote</Text>
              </View>
              <Switch
                value={progress?.reminderEnabled ?? true}
                onValueChange={(val) =>
                  updateReminder(
                    val,
                    progress?.reminderHour ?? 23,
                    progress?.reminderMinute ?? 30
                  )
                }
                trackColor={{ false: Colors.borderSubtle, true: Colors.accentCalmBorder }}
                thumbColor={
                  progress?.reminderEnabled ? Colors.accentCalm : Colors.textMuted
                }
              />
            </View>

            <Text style={styles.reminderDesc}>
              Si la ansiedad aparece en la noche, Brote te enviará un mensaje amigable preguntando
              cómo estuvo tu día para acompañarte.
            </Text>

            <View style={styles.presetsRow}>
              {TIME_PRESETS.map((preset) => {
                const active =
                  (progress?.reminderHour ?? 23) === preset.hour &&
                  (progress?.reminderMinute ?? 30) === preset.minute;
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() => updateReminder(true, preset.hour, preset.minute)}
                    style={[styles.timeChip, active && styles.timeChipActive]}>
                    <Text style={[styles.timeChipText, active && styles.timeChipTextActive]}>
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {Boolean(reminderFeedback) && (
              <Text style={styles.feedbackText}>{reminderFeedback}</Text>
            )}

            <RetroButton
              variant="secondary"
              size="sm"
              fullWidth
              leftIcon={<MessageCircleHeart size={15} color={Colors.accentCalm} />}
              onPress={() => router.push('/(tabs)/chat?checkin=night')}>
              Probar check-in nocturno ahora
            </RetroButton>
          </View>
        </RetroCard>

        {/* Vitrina de recompensas */}
        <SectionHeader
          eyebrow="VITRINA DE HITOS"
          title="Evolución y Premios"
        />

        <View style={styles.rewardsList}>
          {FLAME_LEVELS.map((lvl) => {
            const unlocked =
              lvl.minDays === 0 ||
              bestRecord >= lvl.minDays ||
              (progress?.unlockedMilestones.includes(lvl.minDays) ?? false);
            return (
              <RetroCard
                key={lvl.levelNumber}
                variant={unlocked ? 'elevated' : 'default'}
                padding="md">
                <View style={styles.rewardRow}>
                  <View
                    style={[
                      styles.rewardIcon,
                      {
                        borderColor: unlocked ? lvl.secondaryColor : Colors.borderSubtle,
                        backgroundColor: unlocked ? Colors.bgElevated : Colors.bgBase,
                      },
                    ]}>
                    {unlocked ? (
                      <Award size={20} color={lvl.secondaryColor} />
                    ) : (
                      <Lock size={18} color={Colors.textMuted} />
                    )}
                  </View>

                  <View style={styles.rewardInfo}>
                    <View style={styles.rewardTop}>
                      <Text style={styles.rewardTitle}>{lvl.badgeTitle}</Text>
                      <Text style={styles.rewardDays}>
                        {lvl.minDays === 0 ? 'Inicio' : `${lvl.minDays}d`}
                      </Text>
                    </View>
                    <Text style={styles.rewardSub}>{lvl.name}</Text>
                    <Text style={styles.rewardDesc}>{lvl.rewardDescription}</Text>
                  </View>
                </View>
              </RetroCard>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.bgBase },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSubtle,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { ...Typography.displaySM, color: Colors.textPrimary },
  backSpacer: { width: 34 },
  container: { padding: Spacing.four, gap: Spacing.four, paddingBottom: Spacing.six },
  flameStage: { alignItems: 'center', gap: Spacing.three },
  daysBig: { ...Typography.displayMD, color: Colors.textPrimary, textAlign: 'center' },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgBase,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  progressFill: { height: '100%', borderRadius: Radius.full },
  nextHint: { ...Typography.bodySM, color: Colors.textSecondary, textAlign: 'center' },
  recordPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.accentWarmSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  recordText: { ...Typography.displayXS, color: Colors.accentWarm, fontSize: 10 },
  reminderBox: { gap: Spacing.three },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  cardTitle: { ...Typography.displaySM, color: Colors.textPrimary, fontSize: 13 },
  reminderDesc: { ...Typography.bodySM, color: Colors.textSecondary, lineHeight: 19 },
  presetsRow: { flexDirection: 'row', gap: Spacing.two },
  timeChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgBase,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    alignItems: 'center',
  },
  timeChipActive: {
    borderColor: Colors.accentCalm,
    backgroundColor: Colors.accentCalmSoft,
  },
  timeChipText: { ...Typography.displayXS, color: Colors.textSecondary, fontSize: 10 },
  timeChipTextActive: { color: Colors.accentCalm },
  feedbackText: { ...Typography.bodySM, color: Colors.accentCalm, fontSize: 11 },
  rewardsList: { gap: Spacing.two },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  rewardIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardInfo: { flex: 1, gap: 2 },
  rewardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardTitle: { ...Typography.displaySM, color: Colors.textPrimary, fontSize: 13 },
  rewardDays: { ...Typography.displayXS, color: Colors.accentWarm, fontSize: 10 },
  rewardSub: { ...Typography.displayXS, color: Colors.accentCalm, fontSize: 10 },
  rewardDesc: { ...Typography.bodySM, color: Colors.textSecondary, fontSize: 11 },
});
