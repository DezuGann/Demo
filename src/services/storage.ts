import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '@/types';

const KEYS = {
  USER_PROFILE: 'overit:user_profile',
  LOCAL_USER_ID: 'overit:local_user_id',
} as const;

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

  const generated = `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await AsyncStorage.setItem(KEYS.LOCAL_USER_ID, generated);
  return generated;
}

export async function clearAllLocalData(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.USER_PROFILE, KEYS.LOCAL_USER_ID]);
}
