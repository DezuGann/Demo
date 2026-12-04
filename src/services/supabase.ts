import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { MoodJournalEntry, RelapseLog, UserProfile } from '@/types';
import { getOrCreateLocalUserId } from './storage';

WebBrowser.maybeCompleteAuthSession();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('tu-proyecto.supabase.co');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * Garantiza una sesión anónima en Supabase cuando está configurado.
 * Si no hay credenciales aún, genera un ID local para operar offline.
 */
export async function ensureAnonymousSession(): Promise<string> {
  if (!supabase) {
    return getOrCreateLocalUserId();
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session?.user?.id) {
    return sessionData.session.user.id;
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) {
    console.warn('No se pudo iniciar sesión anónima en Supabase, usando modo offline:', error?.message);
    return getOrCreateLocalUserId();
  }

  return data.user.id;
}

/**
 * Sincroniza el perfil del usuario con la tabla `users` de Supabase.
 */
export async function syncUserProfileToSupabase(profile: UserProfile): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from('users').upsert(
    {
      id: profile.id,
      alias: profile.alias,
      avatar_id: profile.avatar_id,
      breakup_type: profile.breakup_type,
      no_contact_start: profile.no_contact_start,
      reasons_to_leave: profile.reasons_to_leave,
      ai_messages_today: profile.ai_messages_today,
      ai_last_reset: profile.ai_last_reset,
      is_lifetime_unlocked: profile.is_lifetime_unlocked,
    },
    { onConflict: 'id' }
  );

  if (error) {
    console.warn('Error sincronizando perfil con Supabase:', error.message);
  }
}

/**
 * Registra una recaída y actualiza no_contact_start en Supabase.
 */
export async function syncRelapseToSupabase(
  log: RelapseLog,
  newNoContactStart: string
): Promise<void> {
  if (!supabase) return;

  const { error: logError } = await supabase.from('relapse_logs').insert({
    id: log.id,
    user_id: log.user_id,
    previous_streak_seconds: log.previous_streak_seconds,
    trigger_reason: log.trigger_reason ?? null,
    relapsed_at: log.relapsed_at,
  });

  if (logError) {
    console.warn('Error guardando recaída en Supabase:', logError.message);
  }

  const { error: userError } = await supabase
    .from('users')
    .update({ no_contact_start: newNoContactStart })
    .eq('id', log.user_id);

  if (userError) {
    console.warn('Error reiniciando contador en Supabase:', userError.message);
  }
}

/**
 * Registra o elimina el cumplimiento de un reto diario en Supabase.
 */
export async function syncTaskCompletionToSupabase(
  userId: string,
  taskId: number,
  completed: boolean
): Promise<void> {
  if (!supabase) return;

  if (completed) {
    const { error } = await supabase
      .from('user_task_completions')
      .upsert({ user_id: userId, task_id: taskId }, { onConflict: 'user_id,task_id' });
    if (error) console.warn('Error guardando reto completado:', error.message);
  } else {
    const { error } = await supabase
      .from('user_task_completions')
      .delete()
      .eq('user_id', userId)
      .eq('task_id', taskId);
    if (error) console.warn('Error desmarcando reto:', error.message);
  }
}

/**
 * Sincroniza una entrada del diario emocional en Supabase.
 */
export async function syncMoodEntryToSupabase(entry: MoodJournalEntry): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from('mood_journal_entries').insert({
    id: entry.id,
    user_id: entry.user_id,
    mood_score: entry.mood_score,
    emotion_tags: entry.emotion_tags,
    journal_text: entry.journal_text ?? null,
    created_at: entry.created_at,
  });

  if (error) {
    console.warn('Error guardando entrada emocional en Supabase:', error.message);
  }
}

export interface GoogleAuthResult {
  ok: boolean;
  userId?: string;
  email?: string;
  needsSetup?: boolean;
  error?: string;
}

/**
 * Inicia sesión con Google vía Supabase OAuth (soporta Web y Android deep link).
 */
export async function signInWithGoogle(): Promise<GoogleAuthResult> {
  if (!supabase) {
    return {
      ok: false,
      needsSetup: true,
      error: 'Configura EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY en .env para activar Google Login.',
    };
  }

  const redirectTo =
    Platform.OS === 'web'
      ? window.location.origin
      : Linking.createURL('auth/callback');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: Platform.OS !== 'web',
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  if (Platform.OS !== 'web' && data?.url) {
    const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (res.type === 'success' && res.url) {
      const parsed = Linking.parse(res.url);
      const code = typeof parsed.queryParams?.code === 'string' ? parsed.queryParams.code : null;
      if (code) {
        const { data: sessionData, error: exchangeErr } =
          await supabase.auth.exchangeCodeForSession(code);
        if (exchangeErr) return { ok: false, error: exchangeErr.message };
        return {
          ok: true,
          userId: sessionData.user?.id,
          email: sessionData.user?.email,
        };
      }
    }
    return { ok: false, error: 'Inicio de sesión cancelado.' };
  }

  return { ok: true };
}

/**
 * Vincula la cuenta anónima actual con Google conservando el mismo UUID.
 */
export async function linkGoogleAccount(): Promise<GoogleAuthResult> {
  if (!supabase) {
    return {
      ok: false,
      needsSetup: true,
      error: 'Conecta tu proyecto Supabase en .env para vincular tu cuenta con Google.',
    };
  }

  const redirectTo =
    Platform.OS === 'web'
      ? window.location.origin
      : Linking.createURL('auth/callback');

  const { error } = await supabase.auth.linkIdentity({
    provider: 'google',
    options: { redirectTo },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
