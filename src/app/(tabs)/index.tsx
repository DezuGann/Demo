import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { CheckCircle2, Circle, ShieldAlert, Sparkles, X } from 'lucide-react-native';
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
import { PROGRAM_30_DAYS } from '@/constants/program30Days';
import { useNoContactTimer } from '@/hooks/useNoContactTimer';
import {
  getCompletedTaskIds,
  getUserProfile,
  saveRelapseLog,
  saveUserProfile,
  toggleTaskCompletion,
} from '@/services/storage';
import { syncRelapseToSupabase, syncTaskCompletionToSupabase } from '@/services/supabase';
import { RelapseLog, UserProfile } from '@/types';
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
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [completedTaskIds, setCompletedTaskIds] = useState<number[]>([]);
  const [relapseModalVisible, setRelapseModalVisible] = useState(false);
  const [selectedTrigger, setSelectedTrigger] = useState<string>(TRIGGER_PRESETS[0]);
  const [triggerNote, setTriggerNote] = useState('');
  const [savingRelapse, setSavingRelapse] = useState(false);

  const timer = useNoContactTimer(profile?.no_contact_start);

  useFocusEffect(
    useCallback(() => {
      Promise.all([getUserProfile(), getCompletedTaskIds()])
        .then(([loadedProfile, completedIds]) => {
          setProfile(loadedProfile);
          setCompletedTaskIds(completedIds);
        })
        .finally(() => setLoadingProfile(false));
    }, [])
  );

  const currentDay = useMemo(() => {
    if (!profile?.created_at) return 1;
    const createdMs = new Date(profile.created_at).getTime();
    if (Number.isNaN(createdMs)) return 1;
    return Math.min(30, Math.max(1, Math.floor((Date.now() - createdMs) / 86400000) + 1));
  }, [profile?.created_at]);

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
    await syncTaskCompletionToSupabase(profile.id, todayTask.id, updated.includes(todayTask.id));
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
          <ActivityIndicator size="large" color="#38BDF8" />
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
            size={56}
            mood={timer.days >= 7 ? 'milestone' : 'cheer'}
            message={
              isTodayTaskCompleted
                ? '¡Reto de hoy completado! Sigue cuidando tu paz.'
                : undefined
            }
          />

          <NoContactTimer
            timer={timer}
            onPressRelapse={() => setRelapseModalVisible(true)}
          />

          <View style={styles.challengeCard}>
            <View style={styles.challengeTop}>
              <Text style={styles.challengeEyebrow}>
                RETO DEL DÍA {currentDay}/30 • {todayTask.segment.toUpperCase()}
              </Text>
              <Text style={styles.challengeCategory}>{todayTask.category}</Text>
            </View>
            <Text style={styles.challengeTitle}>{todayTask.title}</Text>
            <Text style={styles.challengeDesc}>{todayTask.description}</Text>

            <Pressable
              onPress={handleToggleTodayTask}
              style={[
                styles.challengeBtn,
                isTodayTaskCompleted && styles.challengeBtnDone,
              ]}>
              {isTodayTaskCompleted ? (
                <CheckCircle2 size={18} color="#022C22" />
              ) : (
                <Circle size={18} color="#38BDF8" />
              )}
              <Text
                style={[
                  styles.challengeBtnText,
                  isTodayTaskCompleted && styles.challengeBtnTextDone,
                ]}>
                {isTodayTaskCompleted ? 'Reto completado' : 'Marcar como completado'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Sparkles size={18} color="#38BDF8" />
              <Text style={styles.cardTitle}>Tus anclas guardadas</Text>
            </View>
            {profile?.reasons_to_leave.map((reason, index) => (
              <Text key={index} style={styles.reasonText}>
                • {reason}
              </Text>
            ))}
          </View>
        </ScrollView>

        {/* Botón de pánico accesible con el pulgar */}
        <View style={styles.panicDock}>
          <Pressable onPress={handleOpenPanic} style={styles.panicButton}>
            <ShieldAlert size={20} color="#FECACA" />
            <Text style={styles.panicButtonText}>
              ¿Impulso de escribirle o revisar sus redes?
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Bottom Sheet empático de recaída */}
      <Modal
        visible={relapseModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setRelapseModalVisible(false)}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>No pasa nada, seguimos adelante</Text>
              <Pressable onPress={() => setRelapseModalVisible(false)}>
                <X size={20} color="#94A3B8" />
              </Pressable>
            </View>

            <Text style={styles.sheetSubtitle}>
              Una recaída no borra lo que ya entendiste. Tu racha anterior ({timer.days}d{' '}
              {timer.hours}h) quedará guardada en tu historial. ¿Qué detonó este contacto?
            </Text>

            <View style={styles.chipsWrap}>
              {TRIGGER_PRESETS.map((preset) => {
                const active = selectedTrigger === preset;
                if (loadingProfile) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#38BDF8" />
        </View>
      </SafeAreaView>
    );
  }

  return (
                  <Pressable
                    key={preset}
                    onPress={() => setSelectedTrigger(preset)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {preset}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={triggerNote}
              onChangeText={setTriggerNote}
              placeholder="Nota breve opcional (solo para ti)..."
              placeholderTextColor="#64748B"
              style={styles.noteInput}
            />

            <Pressable
              onPress={handleConfirmRelapse}
              disabled={savingRelapse}
              style={styles.confirmResetBtn}>
              <Text style={styles.confirmResetText}>
                {savingRelapse ? 'Guardando...' : 'Registrar y reiniciar contador'}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1120' },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wrapper: { flex: 1 },
  container: { padding: 20, gap: 16, paddingBottom: 24 },
  header: { gap: 4 },
  greeting: { color: '#F8FAFC', fontSize: 24, fontWeight: '700' },
  subGreeting: { color: '#94A3B8', fontSize: 14 },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: '#E2E8F0', fontSize: 15, fontWeight: '600' },
  reasonText: { color: '#CBD5E1', fontSize: 14, lineHeight: 20 },
  challengeCard: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 10,
  },
  challengeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  challengeEyebrow: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  challengeCategory: {
    color: '#94A3B8',
    fontSize: 11,
    textTransform: 'capitalize',
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  challengeTitle: { color: '#F8FAFC', fontSize: 17, fontWeight: '700' },
  challengeDesc: { color: '#94A3B8', fontSize: 14, lineHeight: 20 },
  challengeBtn: {
    marginTop: 4,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  challengeBtnDone: {
    backgroundColor: '#34D399',
    borderColor: '#34D399',
  },
  challengeBtnText: { color: '#38BDF8', fontSize: 14, fontWeight: '700' },
  challengeBtnTextDone: { color: '#022C22' },
  panicDock: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    backgroundColor: '#0B1120',
  },
  panicButton: {
    backgroundColor: '#7F1D1D',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  panicButtonText: {
    color: '#FEE2E2',
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#111827',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    gap: 14,
    borderTopWidth: 1,
    borderColor: '#1E293B',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitle: { color: '#F8FAFC', fontSize: 18, fontWeight: '700' },
  sheetSubtitle: { color: '#94A3B8', fontSize: 14, lineHeight: 20 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: '#1E293B',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipActive: { borderColor: '#38BDF8', backgroundColor: '#0F172A' },
  chipText: { color: '#CBD5E1', fontSize: 13 },
  chipTextActive: { color: '#38BDF8', fontWeight: '600' },
  noteInput: {
    backgroundColor: '#0B1120',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#F8FAFC',
    fontSize: 14,
  },
  confirmResetBtn: {
    backgroundColor: '#38BDF8',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  confirmResetText: { color: '#0F172A', fontSize: 15, fontWeight: '700' },
});
