import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { BookHeart, RotateCcw } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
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
import {
  clearAllLocalData,
  getMoodEntries,
  getUserProfile,
  saveMoodEntry,
} from '@/services/storage';
import { syncMoodEntryToSupabase } from '@/services/supabase';
import { MoodJournalEntry, UserProfile } from '@/types';
import { generateUuid } from '@/utils/uuid';

const MOOD_LEVELS: { score: 1 | 2 | 3 | 4 | 5; emoji: string; label: string }[] = [
  { score: 1, emoji: '🌧️', label: 'Muy bajo' },
  { score: 2, emoji: '☁️', label: 'Difícil' },
  { score: 3, emoji: '⛅', label: 'Neutral' },
  { score: 4, emoji: '🌤️', label: 'Mejor' },
  { score: 5, emoji: '☀️', label: 'En calma' },
];

const EMOTION_TAGS = ['Calma', 'Ansiedad', 'Nostalgia', 'Alivio', 'Tristeza', 'Orgullo'];

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<MoodJournalEntry[]>([]);
  const [selectedScore, setSelectedScore] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [journalText, setJournalText] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      Promise.all([getUserProfile(), getMoodEntries()]).then(([p, m]) => {
        setProfile(p);
        setEntries(m);
      });
    }, [])
  );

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

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.profileHeader}>
            <Text style={styles.title}>Perfil y Diario</Text>
            <Text style={styles.subTitle}>
              {profile?.alias ?? '--'} • {profile?.breakup_type ?? '--'}
            </Text>
          </View>

          {/* Registro diario de estado de ánimo */}
          <View style={styles.card}>
            <View style={styles.rowCenter}>
              <BookHeart size={18} color="#38BDF8" />
              <Text style={styles.cardTitle}>¿Cómo te sientes hoy?</Text>
            </View>

            <View style={styles.moodRow}>
              {MOOD_LEVELS.map((m) => {
                const active = selectedScore === m.score;
                return (
                  <Pressable
                    key={m.score}
                    onPress={() => setSelectedScore(m.score)}
                    style={[styles.moodBtn, active && styles.moodBtnActive]}>
                    <Text style={styles.moodEmoji}>{m.emoji}</Text>
                    <Text style={[styles.moodLabel, active && styles.moodLabelActive]}>
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.tagsWrap}>
              {EMOTION_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <Pressable
                    key={tag}
                    onPress={() => toggleTag(tag)}
                    style={[styles.tagChip, active && styles.tagChipActive]}>
                    <Text style={[styles.tagText, active && styles.tagTextActive]}>
                      {tag}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={journalText}
              onChangeText={setJournalText}
              placeholder="Escribe lo que sientes hoy (100% privado en tu dispositivo)..."
              placeholderTextColor="#64748B"
              multiline
              numberOfLines={3}
              style={styles.journalInput}
            />

            <Pressable
              onPress={handleSaveEntry}
              disabled={saving}
              style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>
                {saving ? 'Guardando...' : 'Guardar en mi diario'}
              </Text>
            </Pressable>
          </View>

          {/* Gráfico 7 / 30 días */}
          <MoodChart entries={entries} />

          {/* Entradas recientes */}
          {entries.length > 0 && (
            <View style={styles.entriesSection}>
              <Text style={styles.sectionTitle}>Entradas recientes</Text>
              {entries.slice(0, 5).map((entry) => {
                const moodObj = MOOD_LEVELS.find((m) => m.score === entry.mood_score);
                return (
                  <View key={entry.id} style={styles.entryCard}>
                    <View style={styles.entryTop}>
                      <Text style={styles.entryMood}>
                        {moodObj?.emoji} {moodObj?.label} ({entry.mood_score}/5)
                      </Text>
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
                );
              })}
            </View>
          )}

          <Pressable onPress={handleResetDemo} style={styles.resetBtn}>
            <RotateCcw size={18} color="#FCA5A5" />
            <Text style={styles.resetText}>Reiniciar Onboarding (Demo)</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1120' },
  flex: { flex: 1 },
  container: { padding: 20, gap: 16, paddingBottom: 32 },
  profileHeader: { gap: 2 },
  title: { color: '#F8FAFC', fontSize: 24, fontWeight: '700' },
  subTitle: { color: '#94A3B8', fontSize: 13 },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  card: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 12,
  },
  cardTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '700' },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  moodBtn: {
    flex: 1,
    backgroundColor: '#0B1120',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 4,
  },
  moodBtnActive: { borderColor: '#38BDF8', backgroundColor: '#0F172A' },
  moodEmoji: { fontSize: 20 },
  moodLabel: { color: '#94A3B8', fontSize: 10, fontWeight: '600' },
  moodLabelActive: { color: '#38BDF8' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: {
    backgroundColor: '#0B1120',
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 999,
  },
  tagChipActive: { borderColor: '#38BDF8', backgroundColor: '#0F172A' },
  tagText: { color: '#94A3B8', fontSize: 12 },
  tagTextActive: { color: '#38BDF8', fontWeight: '600' },
  journalInput: {
    backgroundColor: '#0B1120',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    color: '#F8FAFC',
    fontSize: 14,
    minHeight: 78,
    textAlignVertical: 'top',
  },
  saveBtn: {
    backgroundColor: '#38BDF8',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveBtnText: { color: '#0F172A', fontSize: 14, fontWeight: '700' },
  entriesSection: { gap: 10 },
  sectionTitle: { color: '#CBD5E1', fontSize: 15, fontWeight: '700' },
  entryCard: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 6,
  },
  entryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  entryMood: { color: '#F8FAFC', fontSize: 13, fontWeight: '700' },
  entryDate: { color: '#64748B', fontSize: 11 },
  entryTags: { color: '#38BDF8', fontSize: 12 },
  entryBody: { color: '#CBD5E1', fontSize: 13, lineHeight: 19 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#450A0A',
    borderWidth: 1,
    borderColor: '#7F1D1D',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  resetText: { color: '#FECACA', fontSize: 14, fontWeight: '600' },
});
