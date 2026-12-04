import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UserProfile } from '@/types';
import { getOrCreateLocalUserId } from './storage';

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
