import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export type BroteMood = 'welcome' | 'cheer' | 'calm' | 'milestone' | 'empathy';

interface BroteMascotProps {
  mood?: BroteMood;
  message?: string;
  size?: number;
  compact?: boolean;
}

const MESSAGES_BY_MOOD: Record<BroteMood, string[]> = {
  welcome: [
    '¡Hola! Soy Brote. Voy a acompañarte paso a paso.',
    'Aquí no hay juicios, solo calma y progreso diario.',
  ],
  cheer: [
    'Cada hora sin escribirle fortalece tu paz mental.',
    'Un día a la vez. Lo estás haciendo mejor de lo que crees.',
    'Toca para un consejo: toma agua y suelta los hombros.',
  ],
  calm: [
    'Respira conmigo. Este pico de ansiedad va a bajar.',
    'No decidas nada en medio de la tormenta. Quédate aquí.',
  ],
  milestone: [
    '¡Increíble racha! Tu constancia está dando frutos.',
    'Mira cuánto has avanzado desde tu Día 1.',
  ],
  empathy: [
    'Una recaída es solo información, no el fin de tu camino.',
    'Volvemos a empezar juntos, con más claridad que antes.',
  ],
};

export function BroteMascot({
  mood = 'cheer',
  message,
  size = 64,
  compact = false,
}: BroteMascotProps) {
  const [msgIndex, setMsgIndex] = useState(0);
  const floatAnim = useRef(new Animated.Value(0)).current;
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -4,
          duration: 1400,
          useNativeDriver: useNative,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: useNative,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim, useNative]);

  const pool = MESSAGES_BY_MOOD[mood];
  const displayText = message ?? pool[msgIndex % pool.length];

  const handleTap = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setMsgIndex((prev) => (prev + 1) % pool.length);
  };

  if (compact) {
    return (
      <Pressable onPress={handleTap} style={styles.compactRow}>
        <Animated.View
          style={[
            styles.avatarFrame,
            { width: size, height: size, transform: [{ translateY: floatAnim }] },
          ]}>
          <Image
            source={require('@/assets/mascots/brote.jpg')}
            style={styles.image}
            resizeMode="cover"
          />
        </Animated.View>
        <View style={styles.bubble}>
          <Text style={styles.bubbleName}>BROTE</Text>
          <Text style={styles.bubbleText}>{displayText}</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={handleTap} style={styles.centerBox}>
      <Animated.View
        style={[
          styles.avatarFrame,
          { width: size, height: size, transform: [{ translateY: floatAnim }] },
        ]}>
        <Image
          source={require('@/assets/mascots/brote.jpg')}
          style={styles.image}
          resizeMode="cover"
        />
      </Animated.View>
      {Boolean(displayText) && (
        <View style={styles.centerBubble}>
          <Text style={styles.bubbleTextCenter}>{displayText}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    alignItems: 'center',
    gap: 10,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#111827',
    borderWidth: 2,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
  },
  avatarFrame: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#34D399',
    overflow: 'hidden',
    backgroundColor: '#0B1120',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  bubble: {
    flex: 1,
    gap: 3,
  },
  bubbleName: {
    color: '#34D399',
    fontSize: 10,
  },
  bubbleText: {
    color: '#E2E8F0',
    fontSize: 11,
    lineHeight: 17,
  },
  centerBubble: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bubbleTextCenter: {
    color: '#CBD5E1',
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },
});
