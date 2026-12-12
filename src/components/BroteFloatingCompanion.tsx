import * as Haptics from 'expo-haptics';
import { usePathname } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { BROTE_SPRITES, type BroteMood } from '@/components/BroteMascot';
import { PixelThoughtBubble } from '@/components/ui/PixelThoughtBubble';
import { Spacing } from '@/constants/theme';
import { useBrote } from '@/context/BroteContext';
import { getUserProfile } from '@/services/storage';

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

const ROUTE_THOUGHTS: Record<string, { text: string; mood: BroteMood }> = {
  '/': {
    text: 'Aqui vigilamos tu racha. Toca el reto si ya lo hiciste hoy.',
    mood: 'cheer',
  },
  '/resources': {
    text: 'Leer 2 minutos calma la mente mucho mas que revisar su chat.',
    mood: 'reading',
  },
  '/community': {
    text: 'No estas solo en esto. Pronto veras historias reales aqui.',
    mood: 'curious',
  },
  '/chat': {
    text: 'Estoy afinando mis circuitos para escucharte 24/7 muy pronto.',
    mood: 'welcome',
  },
  '/profile': {
    text: 'Escribir como te sientes hoy te ayuda a ver tu propio progreso.',
    mood: 'writing',
  },
  '/panic-modal': {
    text: 'Ey, espera! Respira conmigo antes de hacer algo impulsivo.',
    mood: 'alert',
  },
};

const RANDOM_OPINIONS: { text: string; mood: BroteMood }[] = [
  { text: 'Dato rapido: tu cerebro extrana el habito, no necesariamente a esa persona.', mood: 'thinking' },
  { text: 'Si sientes ganas de stalkear, mejor toma agua y cambia de cuarto.', mood: 'alert' },
  { text: 'Cada minuto sin escribirle te devuelve un poco de tu paz.', mood: 'proud' },
  { text: 'Recuerda: silenciar o bloquear tambien es cuidarte.', mood: 'empathy' },
  { text: 'Me encanta verte aqui priorizando tu bienestar.', mood: 'cheer' },
  { text: 'Has probado leer un articulo breve cuando llega la ansiedad?', mood: 'reading' },
];

export function BroteFloatingCompanion() {
  const pathname = usePathname();
  const { thought, think, dismissThought } = useBrote();
  const [bobAnim] = useState(() => new Animated.Value(0));
  const opinionIdxRef = useRef(0);
  const lastPathRef = useRef<string | null>(null);
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: -5,
          duration: 1200,
          useNativeDriver: useNative,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: useNative,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bobAnim, useNative]);

  useEffect(() => {
    if (!pathname || pathname === lastPathRef.current) return;
    lastPathRef.current = pathname;
    const match = ROUTE_THOUGHTS[pathname];
    if (match) {
      think(match.text, match.mood, 4800);
    }
  }, [pathname, think]);

  const handlePressBrote = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    if (opinionIdxRef.current % 3 === 0) {
      const profile = await getUserProfile();
      if (profile?.no_contact_start) {
        const diffMs = Math.max(0, Date.now() - new Date(profile.no_contact_start).getTime());
        const days = Math.floor(diffMs / 86400000);
        const hours = Math.floor((diffMs % 86400000) / 3600000);
        opinionIdxRef.current += 1;
        think(
          days > 0
            ? `Llevas ${days} dias y ${hours}h firme sin contacto. Estoy orgulloso de ti.`
            : `Llevas ${hours}h de calma hoy. Paso a paso se construye la racha.`,
          days >= 7 ? 'milestone' : 'proud',
          5200
        );
        return;
      }
    }

    const item = RANDOM_OPINIONS[opinionIdxRef.current % RANDOM_OPINIONS.length];
    opinionIdxRef.current += 1;
    think(item.text, item.mood, 5000);
  };

  const isInTabs =
    pathname === '/' ||
    pathname === '/resources' ||
    pathname === '/community' ||
    pathname === '/chat' ||
    pathname === '/profile';

  const bottomOffset = isInTabs ? 68 : 14;
  const activeMood: BroteMood = thought?.mood ?? 'cheer';
  const accent = MOOD_ACCENT[activeMood];

  return (
    <View pointerEvents="box-none" style={[styles.overlay, { bottom: bottomOffset }]}>
      {thought ? (
        <Pressable
          onPress={dismissThought}
          accessibilityRole="button"
          style={({ pressed }) => [styles.thoughtWrap, pressed && styles.pressed]}>
          <PixelThoughtBubble
            text={thought.text}
            label="BROTE"
            accentColor={accent}
            tailDirection="down-right"
            showDismiss
          />
        </Pressable>
      ) : null}

      <Pressable
        onPress={handlePressBrote}
        accessibilityRole="button"
        accessibilityLabel="Hablar con Brote"
        style={({ pressed }) => [styles.peekBtn, pressed && styles.pressed]}>
        <Animated.View
          style={[
            styles.spriteBox,
            { transform: [{ translateY: bobAnim }, { rotate: '-6deg' }] },
          ]}>
          <Image
            source={BROTE_SPRITES[activeMood]}
            style={styles.avatarImg}
            resizeMode="contain"
          />
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    right: -4,
    left: Spacing.three,
    alignItems: 'flex-end',
    zIndex: 50,
    gap: 2,
  },
  thoughtWrap: {
    maxWidth: '86%',
    alignItems: 'flex-end',
    marginRight: Spacing.three,
  },
  peekBtn: {
    alignSelf: 'flex-end',
    marginRight: -4,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
  spriteBox: {
    width: 88,
    height: 96,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
});
