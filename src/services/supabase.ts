import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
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

const isServerSide = Platform.OS === 'web' && typeof window === 'undefined';

const safeAuthStorage = {
  getItem: async (key: string) => {
    if (isServerSide) return null;
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string) => {
    if (isServerSide) return;
    await AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    if (isServerSide) return;
    await AsyncStorage.removeItem(key);
  },
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: safeAuthStorage,
        autoRefreshToken: !isServerSide,
        persistSession: !isServerSide,
        detectSessionInUrl: Platform.OS === 'web' && !isServerSide,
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

export interface ConnectedGoogleInfo {
  connected: boolean;
  userId?: string;
  displayName?: string;
  firstName?: string;
  email?: string;
}

/**
 * Extrae síncronamente los datos de Google desde un objeto User de Supabase.
 */
export function extractGoogleInfoFromUser(user: User | null | undefined): ConnectedGoogleInfo {
  if (!user) return { connected: false };

  const isGoogle =
    user.app_metadata?.provider === 'google' ||
    user.identities?.some((id) => id.provider === 'google') === true;

  if (!isGoogle && user.is_anonymous) {
    return { connected: false };
  }

  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const rawName =
    (typeof meta?.full_name === 'string' && meta.full_name) ||
    (typeof meta?.name === 'string' && meta.name) ||
    (typeof user.email === 'string' ? user.email.split('@')[0] : undefined);

  const firstName = rawName ? rawName.trim().split(/\s+/)[0] : undefined;

  return {
    connected: true,
    userId: user.id,
    displayName: rawName?.trim(),
    firstName,
    email: user.email ?? undefined,
  };
}

/**
 * Obtiene la sesión actual y verifica si el usuario está autenticado con Google.
 */
export async function getConnectedGoogleUser(): Promise<ConnectedGoogleInfo> {
  if (!supabase) return { connected: false };

  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.user) {
    return { connected: false };
  }

  return extractGoogleInfoFromUser(data.session.user);
}

export interface GoogleAuthResult {
  ok: boolean;
  userId?: string;
  email?: string;
  needsSetup?: boolean;
  error?: string;
}

/**
 * Procesa los parámetros OAuth (?code=... o #access_token=...) y establece la sesión en Supabase.
 */
export async function consumeOAuthParams(
  search: string,
  hash: string
): Promise<GoogleAuthResult> {
  if (!supabase) {
    return { ok: false, needsSetup: true, error: 'Supabase no configurado.' };
  }

  const queryParams = new URLSearchParams(search);
  const hashParams = new URLSearchParams(hash.replace(/^#/, ''));

  const urlError =
    queryParams.get('error_description') ||
    hashParams.get('error_description') ||
    queryParams.get('error') ||
    hashParams.get('error');

  if (urlError) {
    return { ok: false, error: urlError };
  }

  const code = queryParams.get('code');
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return { ok: false, error: error.message };
    return { ok: true, userId: data.user?.id, email: data.user?.email };
  }

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token');
  if (accessToken && refreshToken) {
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, userId: data.user?.id, email: data.user?.email };
  }

  return { ok: false, error: 'No se recibieron credenciales de Google.' };
}

/**
 * Inicia sesión con Google vía Supabase OAuth:
 * - En Web abre una ventana emergente (popup) para mantener la app en espera.
 * - En Android/iOS abre WebBrowser auth session con deep link.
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

  // En Web, abrir el popup síncronamente durante el clic evita bloqueos en navegadores móviles
  let popup: Window | null = null;
  if (Platform.OS === 'web') {
    const width = 480;
    const height = 640;
    const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
    const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
    popup = window.open(
      'about:blank',
      'overit_google_oauth',
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
    );
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) {
    try {
      if (popup && !popup.closed) popup.close();
    } catch {
      // ignore
    }
    return { ok: false, error: error.message };
  }

  if (Platform.OS === 'web' && data?.url) {
    if (!popup) {
      window.location.href = data.url;
      return { ok: true };
    }

    popup.location.href = data.url;

    return new Promise<GoogleAuthResult>((resolve) => {
      let settled = false;

      const cleanup = () => {
        window.removeEventListener('message', onMessage);
        clearInterval(closeWatcher);
      };

      const finish = (res: GoogleAuthResult) => {
        if (settled) return;
        settled = true;
        cleanup();
        try {
          if (!popup.closed) popup.close();
        } catch {
          // ignore
        }
        resolve(res);
      };

      const onMessage = async (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        const payload = event.data as { type?: string; search?: string; hash?: string } | null;
        if (!payload || payload.type !== 'OVER_IT_GOOGLE_AUTH') return;
        const authRes = await consumeOAuthParams(payload.search ?? '', payload.hash ?? '');
        finish(authRes);
      };

      window.addEventListener('message', onMessage);

      const closeWatcher = setInterval(() => {
        if (popup.closed) {
          finish({ ok: false, error: 'Ventana de Google cerrada antes de completar el acceso.' });
        }
      }, 200);
    });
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
