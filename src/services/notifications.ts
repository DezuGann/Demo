import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const NIGHTLY_CHECKIN_ID = 'brote-nightly-checkin';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

const CHECKIN_MESSAGES = [
  '¿Cómo te sentiste hoy? Cuéntame tu día antes de dormir.',
  'Si la noche se siente pesada, respiremos juntos 1 minuto.',
  'Estoy aquí contigo. ¿Cómo cerró tu mente hoy?',
];

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleNightlyBroteCheckIn(
  hour: number,
  minute: number,
  streakDays: number
): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const granted = await requestNotificationPermission();
  if (!granted) return false;

  await cancelNightlyBroteCheckIn();

  const body =
    streakDays > 0
      ? `Llevas ${streakDays} ${streakDays === 1 ? 'día' : 'días'} cuidando tu paz. ${CHECKIN_MESSAGES[streakDays % CHECKIN_MESSAGES.length]}`
      : CHECKIN_MESSAGES[0];

  await Notifications.scheduleNotificationAsync({
    identifier: NIGHTLY_CHECKIN_ID,
    content: {
      title: 'Brote te escribe',
      body,
      data: { route: '/(tabs)/chat?checkin=night' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  return true;
}

export async function cancelNightlyBroteCheckIn(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(NIGHTLY_CHECKIN_ID);
  } catch {
    // No existía programación previa
  }
}
