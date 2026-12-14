import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  BookHeart,
  Cloud,
  CloudRain,
  CloudSun,
  PhoneCall,
  RotateCcw,
  Sun,
  SunMedium,
} from 'lucide-react-native';
import React, { ComponentType, useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoodChart } from '@/components/MoodChart';
import { RetroButton, RetroCard, SectionHeader, TagChip } from '@/components/ui';
import { getAvatarById } from '@/constants/avatars';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useBrote } from '@/context/BroteContext';
import {
  clearAllLocalData,
  getMoodEntries,
  getStreakProgress,
  getUserProfile,
  saveMoodEntry,
  saveStreakProgress,
} from '@/services/storage';
import { syncMoodEntryToSupabase } from '@/services/supabase';
import { MoodJournalEntry, StreakRewardProgress, UserProfile } from '@/types';
import { generateUuid } from '@/utils/uuid';

interface MoodLevelOption {
  score: 1 | 2 | 3 | 4 | 5;
  label: string;
  color: string;
  Icon: ComponentType<{ size?: number; color?: string }>;
}

const MOOD_LEVELS: MoodLevelOption[] = [
  { score: 1, label: 'Muy bajo', color: Colors.accentAlert, Icon: CloudRain },
  { score: 2, label: 'Difícil', color: Colors.textSecondary, Icon: Cloud },
  { score: 3, label: 'Neutral', color: Colors.accentInfo, Icon: CloudSun },
  { score: 4, label: 'Mejor', color: Colors.accentWarm, Icon: SunMedium },
  { score: 5, label: 'En calma', color: Colors.accentCalm, Icon: Sun },
];

const EMOTION_TAGS = ['Calma', 'Ansiedad', 'Nostalgia', 'Alivio', 'Tristeza', 'Orgullo'];

export default function ProfileScreen() {
  const router = useRouter();
  const { think } = useBrote();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<MoodJournalEntry[]>([]);
  const [selectedScore, setSelectedScore] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [journalText, setJournalText] = useState('');
  const [saving, setSaving] = useState(false);
  const [streakProgress, setStreakProgress] = useState<StreakRewardProgress | null>(null);
  const [trustedName, setTrustedName] = useState('');
  const [trustedPhone, setTrustedPhone] = useState('');
  const [savedTrustedMsg, setSavedTrustedMsg] = useState(false);

  useFocusEffect(
    useCallback(() => {
      Promise.all([getUserProfile(), getMoodEntries(), getStreakProgress()]).then(([p, m, s]) => {
        setProfile(p);
        setEntries(m);
        setStreakProgress(s);
        setTrustedName(s.trustedContactName ?? '');
        setTrustedPhone(s.trustedContactPhone ?? '');
      });
    }, [])
  );

  const handleSaveTrustedContact = async () => {
    const base = streakProgress ?? (await getStreakProgress());
    const updated: StreakRewardProgress = {
      ...base,
      trustedContactName: trustedName.trim() || undefined,
      trustedContactPhone: trustedPhone.trim() || undefined,
    };
    await saveStreakProgress(updated);
    setStreakProgress(updated);
    setSavedTrustedMsg(true);
    setTimeout(() => setSavedTrustedMsg(false), 2500);
    think('Tu contacto de confianza quedó guardado para emergencias.', 'calm', 3500);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveEntry = async () => {
    if (!profile || saving) return;
    try {
      setSaving(true);
      const entry: MoodJournalEntry = {
        id: generateUuid(),
        user_id: profile.id,
        mood_score: selectedScore,
        emotion_tags: selectedTags,
        journal_text: journalText.trim() || undefined,
        created_at: new Date().toISOString(),
      };

      const updated = await saveMoodEntry(entry);
      setEntries(updated);
      setJournalText('');
      setSelectedTags([]);
      think('Nota guardada en tu boveda privada. Buen habito!', 'proud', 4500);
      await syncMoodEntryToSupabase(entry);

      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = async () => {
    await clearAllLocalData();
    router.replace('/(onboarding)/welcome');
  };

  const avatar = getAvatarById(profile?.avatar_id);
  const AvatarIcon = avatar.Icon;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <RetroCard variant="pixel" padding="md">
            <View style={styles.profileRow}>
              <View
                style={[
                  styles.avatarFrame,
                  { backgroundColor: avatar.bg, borderColor: avatar.accent },
                ]}>
                <AvatarIcon size={24} color={avatar.accent} />
              </View>
              <View style={styles.profileMeta}>
                <Text style={styles.title}>{profile?.alias ?? 'Viajero'}</Text>
                <Text style={styles.subTitle}>
                  Proceso: {profile?.breakup_type ?? 'contacto_cero'}
                </Text>
              </View>
              <TagChip variant="neutral" size="sm">
                {entries.length} notas
              </TagChip>
            </View>
          </RetroCard>

          <RetroCard variant="elevated" padding="md">
            <View style={styles.journalInner}>
              <View style={styles.rowCenter}>
                <BookHeart size={18} color={Colors.accentCalm} />
                <Text style={styles.cardTitle}>¿Cómo te sientes hoy?</Text>
              </View>

              <View style={styles.moodRow}>
                {MOOD_LEVELS.map((m) => {
                  const active = selectedScore === m.score;
                  const MoodIcon = m.Icon;
                  return (
                    <Pressable
                      key={m.score}
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                        }
                        setSelectedScore(m.score);
                        think(
                          m.score <= 2
                            ? 'Hoy cuesta un poco mas, y esta bien sentirlo.'
                            : m.score >= 4
                              ? 'Me alegra notar esa calma en tu dia.'
                              : 'Un dia neutral tambien es avance estable.',
                          m.score <= 2 ? 'empathy' : 'writing',
                          3800
                        );
                      }}
                      style={({ pressed }) => [
                        styles.moodBtn,
                        active && {
                          borderColor: m.color,
                          backgroundColor: Colors.bgElevated,
                        },
                        pressed && styles.pressed,
                      ]}>
                      <MoodIcon size={20} color={active ? m.color : Colors.textMuted} />
                      <Text
                        style={[
                          styles.moodLabel,
                          active && { color: m.color },
                        ]}>
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.tagsWrap}>
                {EMOTION_TAGS.map((tag) => (
                  <TagChip
                    key={tag}
                    variant="neutral"
                    size="sm"
                    selected={selectedTags.includes(tag)}
                    onPress={() => toggleTag(tag)}>
                    {tag}
                  </TagChip>
                ))}
              </View>

              <TextInput
                value={journalText}
                onChangeText={setJournalText}
                placeholder="Escribe lo que sientes hoy (100% privado en tu dispositivo)..."
                placeholderTextColor={Colors.textMuted}
                multiline
                numberOfLines={3}
                style={styles.journalInput}
              />

              <RetroButton
                variant="primary"
                size="md"
                fullWidth
                loading={saving}
                onPress={handleSaveEntry}>
                Guardar en mi diario
              </RetroButton>
            </View>
          </RetroCard>

          <MoodChart entries={entries} />

          {entries.length > 0 && (
            <View style={styles.entriesSection}>
              <SectionHeader
                eyebrow="HISTORIAL PRIVADO"
                title="Entradas recientes"
              />
              {entries.slice(0, 5).map((entry) => {
                const moodObj = MOOD_LEVELS.find((m) => m.score === entry.mood_score);
                const EntryIcon = moodObj?.Icon ?? CloudSun;
                return (
                  <RetroCard key={entry.id} variant="default" padding="md">
                    <View style={styles.entryInner}>
                      <View style={styles.entryTop}>
                        <View style={styles.rowCenter}>
                          <EntryIcon size={16} color={moodObj?.color ?? Colors.accentInfo} />
                          <Text style={styles.entryMood}>
                            {moodObj?.label} ({entry.mood_score}/5)
                          </Text>
                        </View>
                        <Text style={styles.entryDate}>
                          {new Date(entry.created_at).toLocaleDateString('es-ES')}
                        </Text>
                      </View>
                      {entry.emotion_tags.length > 0 && (
                        <Text style={styles.entryTags}>{entry.emotion_tags.join(' • ')}</Text>
                      )}
                      {Boolean(entry.journal_text) && (
                        <Text style={styles.entryBody}>{entry.journal_text}</Text>
                      )}
                    </View>
                  </RetroCard>
                );
              })}
            </View>
          )}

          <RetroCard variant="default" padding="md">
            <View style={styles.journalInner}>
              <View style={styles.rowCenter}>
                <PhoneCall size={16} color={Colors.accentAlert} />
                <Text style={styles.cardTitle}>Contacto de confianza (Emergencia)</Text>
              </View>
              <TextInput
                value={trustedName}
                onChangeText={setTrustedName}
                placeholder="Nombre (ej. Mamá, Mejor amigo)"
                placeholderTextColor={Colors.textMuted}
                style={styles.contactInput}
              />
              <TextInput
                value={trustedPhone}
                onChangeText={setTrustedPhone}
                placeholder="Teléfono para llamada rápida"
                placeholderTextColor={Colors.textMuted}
                keyboardType="phone-pad"
                style={styles.contactInput}
              />
              <RetroButton
                variant="secondary"
                size="sm"
                fullWidth
                onPress={handleSaveTrustedContact}>
                {savedTrustedMsg ? 'Contacto guardado' : 'Guardar contacto de confianza'}
              </RetroButton>
            </View>
          </RetroCard>

          <RetroButton
            variant="ghost"
            size="md"
            fullWidth
            onPress={handleResetDemo}
            leftIcon={<RotateCcw size={16} color={Colors.accentAlert} />}>
            Reiniciar Onboarding (Demo)
          </RetroButton>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  flex: { flex: 1 },
  container: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatarFrame: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileMeta: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
  },
  subTitle: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  journalInner: {
    gap: Spacing.three,
  },
  cardTitle: {
    ...Typography.displaySM,
    color: Colors.textPrimary,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  moodBtn: {
    flex: 1,
    backgroundColor: Colors.bgBase,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    borderRadius: Radius.sm,
    paddingVertical: Spacing.two,
    alignItems: 'center',
    gap: Spacing.one,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  moodLabel: {
    ...Typography.bodyXS,
    color: Colors.textSecondary,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  journalInput: {
    backgroundColor: Colors.bgBase,
    borderWidth: 1,
    borderColor: Colors.borderAccent,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    color: Colors.textPrimary,
    ...Typography.bodyMD,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  entriesSection: {
    gap: Spacing.three,
  },
  entryInner: {
    gap: Spacing.one,
  },
  entryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryMood: {
    ...Typography.displayXS,
    color: Colors.textPrimary,
  },
  entryDate: {
    ...Typography.bodyXS,
    color: Colors.textMuted,
  },
  entryTags: {
    ...Typography.bodyXS,
    color: Colors.accentCalm,
  },
  entryBody: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
    marginTop: Spacing.one,
  },
  contactInput: {
    backgroundColor: Colors.bgBase,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    color: Colors.textPrimary,
    ...Typography.bodySM,
  },
});
