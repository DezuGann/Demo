import AsyncStorage from '@react-native-async-storage/async-storage';
import { REWARD_MILESTONE_DAYS } from '@/constants/streakRewards';
import {
  ChatMessage,
  MoodJournalEntry,
  RelapseLog,
  StreakRewardProgress,
  UserProfile,
} from '@/types';
import { generateUuid } from '@/utils/uuid';

const KEYS = {
  USER_PROFILE: 'overit:user_profile',
  LOCAL_USER_ID: 'overit:local_user_id',
  RELAPSE_LOGS: 'overit:relapse_logs',
  COMPLETED_TASKS: 'overit:completed_tasks',
  MOOD_ENTRIES: 'overit:mood_entries',
  IMPULSES_OVERCOME: 'overit:impulses_overcome',
  CHAT_MESSAGES: 'overit:chat_messages',
  STREAK_PROGRESS: 'overit:streak_progress',
} as const;

const DEFAULT_STREAK_PROGRESS: StreakRewardProgress = {
  bestStreakDays: 0,
  unlockedMilestones: [],
  reminderEnabled: true,
  reminderHour: 23,
  reminderMinute: 30,
};

export async function getUserProfile(): Promise<UserProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER_PROFILE);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch (error) {
    console.warn('Error leyendo perfil local:', error);
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
}

export async function getOrCreateLocalUserId(): Promise<string> {
  const existing = await AsyncStorage.getItem(KEYS.LOCAL_USER_ID);
  if (existing) return existing;

  const generated = generateUuid();
  await AsyncStorage.setItem(KEYS.LOCAL_USER_ID, generated);
  return generated;
}

export async function getRelapseLogs(): Promise<RelapseLog[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.RELAPSE_LOGS);
    return raw ? (JSON.parse(raw) as RelapseLog[]) : [];
  } catch (error) {
    console.warn('Error leyendo recaídas locales:', error);
    return [];
  }
}

export async function saveRelapseLog(log: RelapseLog): Promise<void> {
  const current = await getRelapseLogs();
  await AsyncStorage.setItem(KEYS.RELAPSE_LOGS, JSON.stringify([log, ...current]));
}

export async function getCompletedTaskIds(): Promise<number[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.COMPLETED_TASKS);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch (error) {
    console.warn('Error leyendo retos completados:', error);
    return [];
  }
}

export async function toggleTaskCompletion(taskId: number): Promise<number[]> {
  const current = await getCompletedTaskIds();
  const exists = current.includes(taskId);
  const updated = exists ? current.filter((id) => id !== taskId) : [...current, taskId];
  await AsyncStorage.setItem(KEYS.COMPLETED_TASKS, JSON.stringify(updated));
  return updated;
}

export async function getMoodEntries(): Promise<MoodJournalEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.MOOD_ENTRIES);
    return raw ? (JSON.parse(raw) as MoodJournalEntry[]) : [];
  } catch (error) {
    console.warn('Error leyendo diario emocional:', error);
    return [];
  }
}

export async function saveMoodEntry(entry: MoodJournalEntry): Promise<MoodJournalEntry[]> {
  const current = await getMoodEntries();
  const updated = [entry, ...current];
  await AsyncStorage.setItem(KEYS.MOOD_ENTRIES, JSON.stringify(updated));
  return updated;
}

export async function getImpulsesOvercome(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.IMPULSES_OVERCOME);
    return raw ? Math.max(0, Number.parseInt(raw, 10) || 0) : 0;
  } catch {
    return 0;
  }
}

export async function incrementImpulsesOvercome(): Promise<number> {
  const next = (await getImpulsesOvercome()) + 1;
  await AsyncStorage.setItem(KEYS.IMPULSES_OVERCOME, String(next));
  return next;
}

export async function getChatMessages(): Promise<ChatMessage[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CHAT_MESSAGES);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export async function saveChatMessages(messages: ChatMessage[]): Promise<void> {
  const trimmed = messages.slice(-30);
  await AsyncStorage.setItem(KEYS.CHAT_MESSAGES, JSON.stringify(trimmed));
}

export async function getStreakProgress(): Promise<StreakRewardProgress> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.STREAK_PROGRESS);
    if (!raw) return DEFAULT_STREAK_PROGRESS;
    return { ...DEFAULT_STREAK_PROGRESS, ...(JSON.parse(raw) as Partial<StreakRewardProgress>) };
  } catch {
    return DEFAULT_STREAK_PROGRESS;
  }
}

export async function saveStreakProgress(progress: StreakRewardProgress): Promise<void> {
  await AsyncStorage.setItem(KEYS.STREAK_PROGRESS, JSON.stringify(progress));
}

export async function syncStreakMilestones(currentDays: number): Promise<StreakRewardProgress> {
  const current = await getStreakProgress();
  const nextBest = Math.max(current.bestStreakDays, currentDays);
  const newlyUnlocked = REWARD_MILESTONE_DAYS.filter(
    (m) => currentDays >= m && !current.unlockedMilestones.includes(m)
  );

  if (nextBest === current.bestStreakDays && newlyUnlocked.length === 0) {
    return current;
  }

  const updated: StreakRewardProgress = {
    ...current,
    bestStreakDays: nextBest,
    unlockedMilestones: [...current.unlockedMilestones, ...newlyUnlocked].sort((a, b) => a - b),
  };
  await saveStreakProgress(updated);
  return updated;
}

export async function clearAllLocalData(): Promise<void> {
  await AsyncStorage.multiRemove([
    KEYS.USER_PROFILE,
    KEYS.LOCAL_USER_ID,
    KEYS.RELAPSE_LOGS,
    KEYS.COMPLETED_TASKS,
    KEYS.MOOD_ENTRIES,
    KEYS.IMPULSES_OVERCOME,
    KEYS.CHAT_MESSAGES,
    KEYS.STREAK_PROGRESS,
  ]);
}
