import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { NoContactTimerState } from '@/hooks/useNoContactTimer';

interface NoContactTimerProps {
  timer: NoContactTimerState;
  onPressRelapse: () => void;
}

const SIZE = 216;
const STROKE_WIDTH = 10;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const pad2 = (n: number) => String(n).padStart(2, '0');

export function NoContactTimer({ timer, onPressRelapse }: NoContactTimerProps) {
  const strokeDashoffset =
    CIRCUMFERENCE - (CIRCUMFERENCE * Math.min(100, Math.max(0, timer.progressPercent))) / 100;

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>CONTACTO CERO EN VIVO</Text>

      <View style={styles.ringWrapper}>
        <Svg
          width={SIZE}
          height={SIZE}
          style={[styles.svg, { transform: [{ rotate: '-90deg' }] }]}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="#1E293B"
            strokeWidth={STROKE_WIDTH}
            fill="none"
          />
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="#38BDF8"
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
            Meta: {timer.nextMilestoneDays} días ({timer.progressPercent}%)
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

      <Pressable onPress={onPressRelapse} style={styles.relapseBtn}>
        <RotateCcw size={15} color="#94A3B8" />
        <Text style={styles.relapseText}>Tuve contacto (Reiniciar)</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#111827',
    borderRadius: 24,
    paddingVertical: 22,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    alignItems: 'center',
    gap: 16,
  },
  eyebrow: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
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
    color: '#F8FAFC',
    fontSize: 52,
    fontWeight: '800',
    lineHeight: 56,
  },
  daysLabel: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  milestoneText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  clockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B1120',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 12,
  },
  timeUnit: {
    alignItems: 'center',
    minWidth: 46,
  },
  timeValue: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  timeLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  colon: {
    color: '#475569',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  relapseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#1E293B',
  },
  relapseText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '500',
  },
});
