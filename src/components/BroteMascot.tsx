import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Image,
  ImageSourcePropType,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';

import { PixelThoughtBubble } from '@/components/ui/PixelThoughtBubble';
import { Colors, Spacing } from '@/constants/theme';

export type BroteMood =
  | 'welcome'
  | 'cheer'
  | 'calm'
  | 'milestone'
  | 'empathy'
  | 'proud'
  | 'curious'
  | 'reading'
  | 'thinking'
  | 'alert'
  | 'writing';

export const BROTE_SPRITES: Record<BroteMood, ImageSourcePropType> = {
  welcome: require('@/assets/mascots/brote_welcome.png'),
  cheer: require('@/assets/mascots/brote_cheer.png'),
  calm: require('@/assets/mascots/brote_calm.png'),
  milestone: require('@/assets/mascots/brote_milestone.png'),
  empathy: require('@/assets/mascots/brote_empathy.png'),
  proud: require('@/assets/mascots/brote_proud.png'),
  curious: require('@/assets/mascots/brote_curious.png'),
  reading: require('@/assets/mascots/brote_reading.png'),
  thinking: require('@/assets/mascots/brote_thinking.png'),
  alert: require('@/assets/mascots/brote_alert.png'),
  writing: require('@/assets/mascots/brote_writing.png'),
};

interface BroteMascotProps {
  mood?: BroteMood;
  message?: string;
  size?: number;
  compact?: boolean;
}

const MOOD_ACCENT: Record<BroteMood, string> = {
  welcome: '#059669',
  cheer: '#059669',
  calm: '#4F46E5',
  milestone: '#D97706',
  empathy: '#E11D48',
  proud: '#059669',
  curious: '#D97706',
  reading: '#4F46E5',
  thinking: '#4F46E5',
  alert: '#E11D48',
  writing: '#059669',
};

const MESSAGES_BY_MOOD: Partial<Record<BroteMood, string[]>> = {
  welcome: [
    'Hola, soy Brote. Voy a estar contigo en cada paso.',
    'Sin juicios ni prisas. Aqui cuidamos tu calma.',
  ],
  cheer: [
    'Cada hora sin escribirle fortalece tu paz mental.',
    'Un dia a la vez. Lo estas haciendo mejor de lo que crees.',
    'Consejo: toma un sorbo de agua y suelta los hombros.',
  ],
  calm: [
    'Respira conmigo. Este pico de ansiedad va a bajar.',
    'No decidas nada en medio de la tormenta. Quedate aqui.',
  ],
  milestone: [
    'Tremenda racha! Tu constancia esta dando frutos.',
    'Mira cuanto has avanzado desde tu Dia 1.',
  ],
  empathy: [
    'Una recaida es solo informacion, no el fin del camino.',
    'Volvemos a empezar juntos, con mas claridad.',
  ],
  proud: ['Reto completado! Tu version futura te lo agradece.'],
  alert: ['Espera un segundo! Respira antes de actuar por impulso.'],
};

export function BroteMascot({
  mood = 'cheer',
  message,
  size = 92,
  compact = false,
}: BroteMascotProps) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [floatAnim] = useState(() => new Animated.Value(0));
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -5,
          duration: 1300,
          useNativeDriver: useNative,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1300,
          useNativeDriver: useNative,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim, useNative]);

  const pool = MESSAGES_BY_MOOD[mood] ?? MESSAGES_BY_MOOD.cheer!;
  const displayText = message ?? pool[msgIndex % pool.length];
  const accentColor = MOOD_ACCENT[mood];
  const spriteSource = BROTE_SPRITES[mood];

  const handleTap = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setMsgIndex((prev) => (prev + 1) % pool.length);
  };

  if (compact) {
    const compactSize = Math.max(size, 72);
    return (
      <Pressable
        onPress={handleTap}
        style={({ pressed }) => [styles.compactRow, pressed && styles.pressed]}>
        <Animated.View
          style={{
            width: compactSize,
            height: compactSize,
            transform: [{ translateY: floatAnim }],
          }}>
          <Image source={spriteSource} style={styles.image} resizeMode="contain" />
        </Animated.View>

        <PixelThoughtBubble
          text={displayText}
          label="BROTE"
          accentColor={accentColor}
          tailDirection="left"
        />
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handleTap}
      style={({ pressed }) => [styles.centerBox, pressed && styles.pressed]}>
      {Boolean(displayText) && (
        <PixelThoughtBubble
          text={displayText}
          accentColor={accentColor}
          tailDirection="down"
          centered
        />
      )}
      <Animated.View
        style={{
          width: size,
          height: size,
          transform: [{ translateY: floatAnim }],
        }}>
        <Image source={spriteSource} style={styles.image} resizeMode="contain" />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.9,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export { Colors };
