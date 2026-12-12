import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface BreathingCircleProps {
  durationSeconds?: number;
  onComplete?: () => void;
}

type BreathPhase = 'Inhala' | 'Mantén' | 'Exhala';

const CYCLE_SECONDS = 12;

export function BreathingCircle({ durationSeconds = 60, onComplete }: BreathingCircleProps) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const [phase, setPhase] = useState<BreathPhase>('Inhala');
  const [scale] = useState(() => new Animated.Value(0.68));
  const lastPhaseRef = useRef<BreathPhase | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const startTime = Date.now();
    const useNative = Platform.OS !== 'web';

    const triggerHaptic = (nextPhase: BreathPhase) => {
      if (Platform.OS === 'web') return;
      if (nextPhase === 'Inhala') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      } else if (nextPhase === 'Mantén') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      } else {
        Haptics.selectionAsync().catch(() => {});
      }
    };

    const runScaleAnimation = (nextPhase: BreathPhase) => {
      if (nextPhase === 'Inhala') {
        Animated.timing(scale, {
          toValue: 1,
          duration: 3900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }).start();
      } else if (nextPhase === 'Exhala') {
        Animated.timing(scale, {
          toValue: 0.68,
          duration: 3900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }).start();
      }
    };

    const tick = () => {
      const elapsedSec = Math.floor((Date.now() - startTime) / 1000);
      const left = Math.max(0, durationSeconds - elapsedSec);
      setRemaining(left);

      const cyclePos = elapsedSec % CYCLE_SECONDS;
      const nextPhase: BreathPhase =
        cyclePos < 4 ? 'Inhala' : cyclePos < 8 ? 'Mantén' : 'Exhala';

      if (lastPhaseRef.current !== nextPhase) {
        lastPhaseRef.current = nextPhase;
        setPhase(nextPhase);
        triggerHaptic(nextPhase);
        runScaleAnimation(nextPhase);
      }

      if (left <= 0) {
        clearInterval(timer);
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
        onCompleteRef.current?.();
      }
    };

    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [durationSeconds, scale]);

  const progress = Math.round(((durationSeconds - remaining) / durationSeconds) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.circleStage}>
        <Svg width={220} height={220} style={styles.outerRing}>
          <Circle
            cx={110}
            cy={110}
            r={102}
            stroke={Colors.borderAccent}
            strokeWidth={3}
            strokeDasharray="6 6"
            fill="none"
          />
        </Svg>

        <Animated.View style={[styles.breathOrb, { transform: [{ scale }] }]}>
          <Text style={styles.phaseText}>{phase.toUpperCase()}</Text>
          <Text style={styles.phaseHint}>4 segundos</Text>
        </Animated.View>
      </View>

      <Text style={styles.timerText}>{remaining}s restantes</Text>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.four,
    width: '100%',
  },
  circleStage: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    position: 'absolute',
  },
  breathOrb: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: Colors.accentCalmSoft,
    borderWidth: 2,
    borderColor: Colors.accentCalm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  phaseText: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
  },
  phaseHint: {
    ...Typography.bodySM,
    color: Colors.accentCalm,
  },
  timerText: {
    ...Typography.monoMD,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    width: '80%',
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgElevated,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accentCalm,
  },
});
