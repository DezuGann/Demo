import * as Haptics from 'expo-haptics';
import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { RetroCard, TagChip } from '@/components/ui';
import { Colors, PIXEL_FONT_BOLD, Radius, Spacing, Typography } from '@/constants/theme';
import { NoContactTimerState } from '@/hooks/useNoContactTimer';

interface NoContactTimerProps {
  timer: NoContactTimerState;
  onPressRelapse: () => void;
}

const SIZE = 208;
const STROKE_WIDTH = 9;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const pad2 = (n: number) => String(n).padStart(2, '0');

export function NoContactTimer({ timer, onPressRelapse }: NoContactTimerProps) {
  const strokeDashoffset =
    CIRCUMFERENCE - (CIRCUMFERENCE * Math.min(100, Math.max(0, timer.progressPercent))) / 100;

  const handleRelapsePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPressRelapse();
  };

  return (
    <RetroCard variant="pixel" padding="lg">
      <View style={styles.inner}>
        <TagChip variant="calm" size="sm">
          CONTACTO CERO EN VIVO
        </TagChip>

        <View style={styles.ringWrapper}>
          <Svg
            width={SIZE}
            height={SIZE}
            style={[styles.svg, { transform: [{ rotate: '-90deg' }] }]}>
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke={Colors.borderSubtle}
              strokeWidth={STROKE_WIDTH}
              fill="none"
            />
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke={Colors.accentCalm}
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>

          <View style={styles.ringCenter}>
            <Text style={styles.daysNumber}>{timer.days}</Text>
            <Text style={styles.daysLabel}>{timer.days === 1 ? 'DÍA' : 'DÍAS'}</Text>
            <Text style={styles.milestoneText}>
              Meta {timer.nextMilestoneDays}d • {timer.progressPercent}%
            </Text>
          </View>
        </View>

        <View style={styles.clockRow}>
          <View style={styles.timeUnit}>
            <Text style={styles.timeValue}>{pad2(timer.hours)}</Text>
            <Text style={styles.timeLabel}>HRS</Text>
          </View>
          <Text style={styles.colon}>:</Text>
          <View style={styles.timeUnit}>
            <Text style={styles.timeValue}>{pad2(timer.minutes)}</Text>
            <Text style={styles.timeLabel}>MIN</Text>
          </View>
          <Text style={styles.colon}>:</Text>
          <View style={styles.timeUnit}>
            <Text style={styles.timeValue}>{pad2(timer.seconds)}</Text>
            <Text style={styles.timeLabel}>SEG</Text>
          </View>
        </View>

        <Pressable
          onPress={handleRelapsePress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.relapseBtn, pressed && styles.relapsePressed]}>
          <RotateCcw size={14} color={Colors.textSecondary} />
          <Text style={styles.relapseText}>Tuve contacto (Reiniciar)</Text>
        </Pressable>
      </View>
    </RetroCard>
  );
}

const styles = StyleSheet.create({
  inner: {
    alignItems: 'center',
    gap: Spacing.four,
  },
  ringWrapper: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  ringCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  daysNumber: {
    fontFamily: PIXEL_FONT_BOLD,
    color: Colors.textPrimary,
    fontSize: 44,
    lineHeight: 50,
  },
  daysLabel: {
    ...Typography.displayXS,
    color: Colors.textSecondary,
    letterSpacing: 1.4,
  },
  milestoneText: {
    ...Typography.bodyXS,
    color: Colors.accentWarm,
    marginTop: Spacing.one,
  },
  clockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgBase,
    borderRadius: Radius.md,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    gap: Spacing.three,
  },
  timeUnit: {
    alignItems: 'center',
    minWidth: 44,
  },
  timeValue: {
    ...Typography.monoLG,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  timeLabel: {
    ...Typography.displayXS,
    fontSize: 9,
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  colon: {
    ...Typography.monoLG,
    color: Colors.textMuted,
    marginBottom: 12,
  },
  relapseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  relapsePressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  relapseText: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
});
