import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { CheckCircle2, ChevronRight, Circle, Moon, ShieldAlert, Sparkles, X } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BroteMascot } from '@/components/BroteMascot';
import { NoContactTimer } from '@/components/NoContactTimer';
import { PixelFlame } from '@/components/PixelFlame';
import { RetroButton, RetroCard, SectionHeader, TagChip } from '@/components/ui';
import { PROGRAM_30_DAYS } from '@/constants/program30Days';
import { getFlameLevel, getNextFlameLevel } from '@/constants/streakRewards';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useBrote } from '@/context/BroteContext';
import { useNoContactTimer } from '@/hooks/useNoContactTimer';
import {
  getCompletedTaskIds,
  getMoodEntries,
  getUserProfile,
  saveRelapseLog,
  saveUserProfile,
  syncStreakMilestones,
  toggleTaskCompletion,
} from '@/services/storage';
import { syncRelapseToSupabase, syncTaskCompletionToSupabase } from '@/services/supabase';
import { RelapseLog, StreakRewardProgress, UserProfile } from '@/types';
import { generateUuid } from '@/utils/uuid';

const TRIGGER_PRESETS = [
  'Soledad / Noche',
  'Vi sus redes sociales',
  'Me escribió primero',
  'Recuerdo repentino',
  'Ansiedad o estrés',
];

export default function HomeScreen() {
  const router = useRouter();
  const { think } = useBrote();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [completedTaskIds, setCompletedTaskIds] = useState<number[]>([]);
  const [relapseModalVisible, setRelapseModalVisible] = useState(false);
  const [selectedTrigger, setSelectedTrigger] = useState<string>(TRIGGER_PRESETS[0]);
  const [triggerNote, setTriggerNote] = useState('');
  const [savingRelapse, setSavingRelapse] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [streakProgress, setStreakProgress] = useState<StreakRewardProgress | null>(null);
  const [hasMoodToday, setHasMoodToday] = useState(false);

  const timer = useNoContactTimer(profile?.no_contact_start);

  useFocusEffect(
    useCallback(() => {
      setNowMs(Date.now());
      Promise.all([getUserProfile(), getCompletedTaskIds(), getMoodEntries()])
        .then(async ([loadedProfile, completedIds, moodEntries]) => {
          setProfile(loadedProfile);
          setCompletedTaskIds(completedIds);

          const todayStr = new Date().toISOString().split('T')[0];
          setHasMoodToday(moodEntries.some((e) => e.created_at.startsWith(todayStr)));

          const days = loadedProfile
            ? Math.max(
                0,
                Math.floor(
                  (Date.now() - new Date(loadedProfile.no_contact_start).getTime()) / 86400000
                )
              )
            : 0;
          const synced = await syncStreakMilestones(days);
          setStreakProgress(synced);
        })
        .finally(() => setLoadingProfile(false));
    }, [])
  );

  const currentDay = useMemo(() => {
    if (!profile) return 1;
    const createdMs = new Date(profile.created_at).getTime();
    if (Number.isNaN(createdMs)) return 1;
    return Math.min(30, Math.max(1, Math.floor((nowMs - createdMs) / 86400000) + 1));
  }, [profile, nowMs]);

  const todayTask = useMemo(
    () => PROGRAM_30_DAYS.find((t) => t.day_number === currentDay) ?? PROGRAM_30_DAYS[0],
    [currentDay]
  );

  const isTodayTaskCompleted = completedTaskIds.includes(todayTask.id);

  const handleToggleTodayTask = async () => {
    if (!profile) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    const updated = await toggleTaskCompletion(todayTask.id);
    setCompletedTaskIds(updated);
    const completedNow = updated.includes(todayTask.id);
    think(
      completedNow
        ? 'Genial! Completar el reto diario entrena tu mente para soltar.'
        : 'Sin prisa, puedes retomarlo mas tarde hoy.',
      completedNow ? 'proud' : 'thinking',
      4200
    );
    await syncTaskCompletionToSupabase(profile.id, todayTask.id, completedNow);
  };

  const handleOpenPanic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    router.push('/panic-modal');
  };

  const handleConfirmRelapse = async () => {
    if (!profile || savingRelapse) return;
    try {
      setSavingRelapse(true);
      const nowIso = new Date().toISOString();
      const reason = triggerNote.trim()
        ? `${selectedTrigger}: ${triggerNote.trim()}`
        : selectedTrigger;

      const log: RelapseLog = {
        id: generateUuid(),
        user_id: profile.id,
        previous_streak_seconds: timer.totalSeconds,
        trigger_reason: reason,
        relapsed_at: nowIso,
      };

      const updatedProfile: UserProfile = {
        ...profile,
        no_contact_start: nowIso,
      };

      await saveRelapseLog(log);
      await saveUserProfile(updatedProfile);
      await syncRelapseToSupabase(log, nowIso);

      setProfile(updatedProfile);
      setTriggerNote('');
      setRelapseModalVisible(false);
      think(
        'Gracias por ser honesto contigo. Anotamos el detonante y volvemos a empezar.',
        'empathy',
        5500
      );

      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } finally {
      setSavingRelapse(false);
    }
  };

  if (loadingProfile) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.accentCalm} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.wrapper}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.header}>
            <Text style={styles.greeting}>Hola, {profile?.alias ?? 'Viajero'}</Text>
            <Text style={styles.subGreeting}>Un día a la vez. Estás protegiendo tu calma.</Text>
          </View>

          <BroteMascot
            compact
            size={54}
            mood={timer.days >= 7 ? 'milestone' : 'cheer'}
            message={
              isTodayTaskCompleted
                ? 'Reto de hoy completado. Sigue cuidando tu paz.'
                : undefined
            }
          />

          <NoContactTimer
            timer={timer}
            onPressRelapse={() => setRelapseModalVisible(true)}
          />

          {(() => {
            const flame = getFlameLevel(timer.days);
            const next = getNextFlameLevel(timer.days);
            const best = Math.max(streakProgress?.bestStreakDays ?? 0, timer.days);
            return (
              <RetroCard
                variant="pixel"
                padding="md"
                onPress={() => router.push('/streak' as never)}>
                <View style={styles.flameRow}>
                  <PixelFlame level={flame} size={46} />
                  <View style={styles.flameInfo}>
                    <Text style={styles.flameEyebrow}>
                      LLAMA NIVEL {flame.levelNumber} • RÉCORD {best}D
                    </Text>
                    <Text style={styles.flameTitle}>{flame.name}</Text>
                    <Text style={styles.flameSub}>
                      {next
                        ? `Siguiente premio a los ${next.minDays} días`
                        : 'Evolución máxima alcanzada'}
                    </Text>
                  </View>
                  <ChevronRight size={18} color={Colors.textSecondary} />
                </View>
              </RetroCard>
            );
          })()}

          {new Date(nowMs).getHours() >= 22 && !hasMoodToday && (
            <RetroCard
              variant="elevated"
              padding="md"
              onPress={() => router.push('/(tabs)/chat?checkin=night' as never)}>
              <View style={styles.flameRow}>
                <Moon size={22} color={Colors.accentCalm} />
                <View style={styles.flameInfo}>
                  <Text style={styles.flameTitle}>¿Cómo te sentiste hoy?</Text>
                  <Text style={styles.flameSub}>
                    Brote te espera para cerrar la noche con calma.
                  </Text>
                </View>
                <ChevronRight size={18} color={Colors.accentCalm} />
              </View>
            </RetroCard>
          )}

          <RetroCard variant="elevated" padding="md">
            <View style={styles.challengeInner}>
              <View style={styles.challengeTop}>
                <SectionHeader
                  eyebrow={`RETO DÍA ${currentDay}/30 • ${todayTask.segment}`}
                  title={todayTask.title}
                />
                <TagChip variant={isTodayTaskCompleted ? 'calm' : 'info'} size="sm">
                  {todayTask.category}
                </TagChip>
              </View>

              <Text style={styles.challengeDesc}>{todayTask.description}</Text>

              <RetroButton
                variant={isTodayTaskCompleted ? 'primary' : 'secondary'}
                size="md"
                fullWidth
                onPress={handleToggleTodayTask}
                leftIcon={
                  isTodayTaskCompleted ? (
                    <CheckCircle2 size={17} color={Colors.textInverse} />
                  ) : (
                    <Circle size={17} color={Colors.accentCalm} />
                  )
                }>
                {isTodayTaskCompleted ? 'Reto completado' : 'Marcar como completado'}
              </RetroButton>
            </View>
          </RetroCard>

          <RetroCard variant="default" padding="md">
            <View style={styles.anchorsInner}>
              <View style={styles.cardHeader}>
                <Sparkles size={16} color={Colors.accentWarm} />
                <Text style={styles.cardTitle}>Tus anclas guardadas</Text>
              </View>
              {profile?.reasons_to_leave.map((reason, index) => (
                <View key={index} style={styles.reasonRow}>
                  <View style={styles.reasonBullet} />
                  <Text style={styles.reasonText}>{reason}</Text>
                </View>
              ))}
            </View>
          </RetroCard>
        </ScrollView>

        <View style={styles.panicDock}>
          <Pressable
            onPress={handleOpenPanic}
            accessibilityRole="button"
            style={({ pressed }) => [styles.panicButton, pressed && styles.panicPressed]}>
            <ShieldAlert size={19} color={Colors.accentAlert} />
            <Text style={styles.panicButtonText}>
              ¿Impulso de escribirle o revisar sus redes?
            </Text>
          </Pressable>
        </View>
      </View>

      <Modal
        visible={relapseModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setRelapseModalVisible(false)}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <RetroCard variant="elevated" padding="lg" style={styles.bottomSheet}>
            <View style={styles.sheetInner}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>No pasa nada, seguimos</Text>
                <Pressable
                  onPress={() => setRelapseModalVisible(false)}
                  hitSlop={8}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <X size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>

              <Text style={styles.sheetSubtitle}>
                Una recaída no borra lo que ya entendiste. Tu racha anterior ({timer.days}d{' '}
                {timer.hours}h) quedará guardada en tu historial. ¿Qué detonó este contacto?
              </Text>

              <View style={styles.chipsWrap}>
                {TRIGGER_PRESETS.map((preset) => (
                  <TagChip
                    key={preset}
                    variant="neutral"
                    size="md"
                    selected={selectedTrigger === preset}
                    onPress={() => setSelectedTrigger(preset)}>
                    {preset}
                  </TagChip>
                ))}
              </View>

              <TextInput
                value={triggerNote}
                onChangeText={setTriggerNote}
                placeholder="Nota breve opcional (solo para ti)..."
                placeholderTextColor={Colors.textMuted}
                style={styles.noteInput}
              />

              <RetroButton
                variant="alert"
                size="lg"
                fullWidth
                loading={savingRelapse}
                onPress={handleConfirmRelapse}>
                Registrar y reiniciar contador
              </RetroButton>
            </View>
          </RetroCard>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
  },
  container: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.one,
  },
  greeting: {
    ...Typography.displayLG,
    color: Colors.textPrimary,
  },
  subGreeting: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  challengeInner: {
    gap: Spacing.three,
  },
  challengeTop: {
    gap: Spacing.two,
  },
  challengeDesc: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
  },
  anchorsInner: {
    gap: Spacing.two,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  cardTitle: {
    ...Typography.displaySM,
    color: Colors.textPrimary,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  reasonBullet: {
    width: 6,
    height: 6,
    marginTop: 8,
    backgroundColor: Colors.accentCalm,
    borderRadius: Radius.none,
  },
  reasonText: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
    flex: 1,
  },
  panicDock: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.borderSubtle,
    backgroundColor: Colors.bgBase,
  },
  flameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  flameInfo: {
    flex: 1,
    gap: 2,
  },
  flameEyebrow: {
    ...Typography.displayXS,
    color: Colors.accentWarm,
    fontSize: 9,
  },
  flameTitle: {
    ...Typography.displaySM,
    color: Colors.textPrimary,
    fontSize: 13,
  },
  flameSub: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
    fontSize: 11,
  },
  panicButton: {
    backgroundColor: Colors.accentAlertSoft,
    borderWidth: 1,
    borderColor: Colors.accentAlertBorder,
    borderRadius: Radius.md,
    minHeight: 48,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  panicPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  panicButtonText: {
    ...Typography.bodySM,
    fontWeight: '600',
    color: Colors.accentAlert,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.bgOverlay,
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
  },
  sheetInner: {
    gap: Spacing.four,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
  },
  pressed: {
    opacity: 0.8,
  },
  sheetSubtitle: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  noteInput: {
    backgroundColor: Colors.bgBase,
    borderWidth: 1,
    borderColor: Colors.borderAccent,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    color: Colors.textPrimary,
    ...Typography.bodyMD,
  },
});
