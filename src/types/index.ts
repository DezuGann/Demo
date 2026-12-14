export type BreakupType = 'ruptura' | 'divorcio' | 'ghosting' | 'contacto_cero';

export type TaskCategory = 'habito' | 'reflexion' | 'mindfulness';

export interface UserProfile {
  id: string;
  alias: string;
  avatar_id: number;
  breakup_type: BreakupType;
  no_contact_start: string;
  reasons_to_leave: string[];
  ai_messages_today: number;
  ai_last_reset: string;
  is_lifetime_unlocked: boolean;
  created_at: string;
}

export interface ProgramTask {
  id: number;
  day_number: number;
  segment: string;
  category: TaskCategory;
  title: string;
  description: string;
}

export interface MoodJournalEntry {
  id: string;
  user_id: string;
  mood_score: 1 | 2 | 3 | 4 | 5;
  emotion_tags: string[];
  journal_text?: string;
  created_at: string;
}

export interface CommunityPost {
  id: string;
  user_id: string;
  streak_days_snapshot: number;
  content: string;
  likes_count: number;
  is_flagged: boolean;
  created_at: string;
}

export interface RelapseLog {
  id: string;
  user_id: string;
  previous_streak_seconds: number;
  trigger_reason?: string;
  relapsed_at: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'brote';
  text: string;
  mood?: 'welcome' | 'cheer' | 'calm' | 'milestone' | 'empathy' | 'proud' | 'curious' | 'reading' | 'thinking' | 'alert' | 'writing';
  usedAi?: boolean;
  isCrisis?: boolean;
  createdAt: string;
}

export interface StreakRewardProgress {
  bestStreakDays: number;
  unlockedMilestones: number[];
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  trustedContactName?: string;
  trustedContactPhone?: string;
}
