import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { RetroCard, TagChip } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { MoodJournalEntry } from '@/types';

interface MoodChartProps {
  entries: MoodJournalEntry[];
}

const CHART_WIDTH = 310;
const CHART_HEIGHT = 140;
const PAD_LEFT = 24;
const PAD_RIGHT = 14;
const PAD_TOP = 16;
const PAD_BOTTOM = 24;

export function MoodChart({ entries }: MoodChartProps) {
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);
  const [nowMs] = useState(() => Date.now());

  const pointsData = useMemo(() => {
    const cutoff = nowMs - rangeDays * 86400000;
    const filtered = entries
      .filter((e) => new Date(e.created_at).getTime() >= cutoff)
      .slice()
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    if (filtered.length === 0) return [];

    const plotW = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
    const plotH = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

    return filtered.map((entry, idx) => {
      const x =
        filtered.length === 1
          ? PAD_LEFT + plotW / 2
          : PAD_LEFT + (idx / (filtered.length - 1)) * plotW;
      const normalized = (entry.mood_score - 1) / 4;
      const y = PAD_TOP + plotH * (1 - normalized);
      return {
        id: entry.id,
        x,
        y,
        score: entry.mood_score,
        label: new Date(entry.created_at).toLocaleDateString('es-ES', {
          day: '2-digit',
          month: '2-digit',
        }),
      };
    });
  }, [entries, rangeDays, nowMs]);

  const polylinePoints = pointsData.map((p) => `${p.x},${p.y}`).join(' ');
  const plotH = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

  return (
    <RetroCard variant="default" padding="md">
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.title}>Evolución emocional</Text>
          <View style={styles.toggleRow}>
            <TagChip
              variant="neutral"
              size="sm"
              selected={rangeDays === 7}
              onPress={() => setRangeDays(7)}>
              7d
            </TagChip>
            <TagChip
              variant="neutral"
              size="sm"
              selected={rangeDays === 30}
              onPress={() => setRangeDays(30)}>
              30d
            </TagChip>
          </View>
        </View>

        {pointsData.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Registra tu estado de ánimo hoy para ver tu gráfica de {rangeDays} días.
            </Text>
          </View>
        ) : (
          <View style={styles.svgWrap}>
            <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
              {[1, 3, 5].map((level) => {
                const y = PAD_TOP + plotH * (1 - (level - 1) / 4);
                return (
                  <React.Fragment key={level}>
                    <Line
                      x1={PAD_LEFT}
                      y1={y}
                      x2={CHART_WIDTH - PAD_RIGHT}
                      y2={y}
                      stroke={Colors.borderSubtle}
                      strokeDasharray="4 4"
                      strokeWidth={1}
                    />
                    <SvgText x={6} y={y + 4} fill={Colors.textMuted} fontSize={10}>
                      {level}
                    </SvgText>
                  </React.Fragment>
                );
              })}

              {pointsData.length > 1 && (
                <Polyline
                  points={polylinePoints}
                  fill="none"
                  stroke={Colors.accentCalm}
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {pointsData.map((pt) => (
                <Circle
                  key={pt.id}
                  cx={pt.x}
                  cy={pt.y}
                  r={4.5}
                  fill={Colors.accentCalm}
                  stroke={Colors.bgSurface}
                  strokeWidth={2}
                />
              ))}

              {pointsData.length > 0 && (
                <>
                  <SvgText
                    x={pointsData[0].x}
                    y={CHART_HEIGHT - 4}
                    fill={Colors.textMuted}
                    fontSize={10}
                    textAnchor="middle">
                    {pointsData[0].label}
                  </SvgText>
                  {pointsData.length > 1 && (
                    <SvgText
                      x={pointsData[pointsData.length - 1].x}
                      y={CHART_HEIGHT - 4}
                      fill={Colors.textMuted}
                      fontSize={10}
                      textAnchor="middle">
                      {pointsData[pointsData.length - 1].label}
                    </SvgText>
                  )}
                </>
              )}
            </Svg>
          </View>
        )}
      </View>
    </RetroCard>
  );
}

const styles = StyleSheet.create({
  inner: {
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    ...Typography.displaySM,
    color: Colors.textPrimary,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  svgWrap: {
    alignItems: 'center',
    backgroundColor: Colors.bgBase,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    paddingVertical: Spacing.two,
  },
  emptyBox: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    backgroundColor: Colors.bgBase,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  emptyText: {
    ...Typography.bodySM,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
