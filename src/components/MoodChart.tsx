import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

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

  const pointsData = useMemo(() => {
    const cutoff = Date.now() - rangeDays * 86400000;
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
      const normalized = (entry.mood_score - 1) / 4; // 0..1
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
  }, [entries, rangeDays]);

  const polylinePoints = pointsData.map((p) => `${p.x},${p.y}`).join(' ');
  const plotH = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Evolución emocional</Text>
        <View style={styles.toggleRow}>
          <Pressable
            onPress={() => setRangeDays(7)}
            style={[styles.toggleBtn, rangeDays === 7 && styles.toggleBtnActive]}>
            <Text style={[styles.toggleText, rangeDays === 7 && styles.toggleTextActive]}>
              7d
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setRangeDays(30)}
            style={[styles.toggleBtn, rangeDays === 30 && styles.toggleBtnActive]}>
            <Text style={[styles.toggleText, rangeDays === 30 && styles.toggleTextActive]}>
              30d
            </Text>
          </Pressable>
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
                    stroke="#1E293B"
                    strokeDasharray="4 4"
                    strokeWidth={1}
                  />
                  <SvgText
                    x={6}
                    y={y + 4}
                    fill="#64748B"
                    fontSize={10}>
                    {level}
                  </SvgText>
                </React.Fragment>
              );
            })}

            {pointsData.length > 1 && (
              <Polyline
                points={polylinePoints}
                fill="none"
                stroke="#38BDF8"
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
                fill="#38BDF8"
                stroke="#0B1120"
                strokeWidth={2}
              />
            ))}

            {pointsData.length > 0 && (
              <>
                <SvgText
                  x={pointsData[0].x}
                  y={CHART_HEIGHT - 4}
                  fill="#64748B"
                  fontSize={10}
                  textAnchor="middle">
                  {pointsData[0].label}
                </SvgText>
                {pointsData.length > 1 && (
                  <SvgText
                    x={pointsData[pointsData.length - 1].x}
                    y={CHART_HEIGHT - 4}
                    fill="#64748B"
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
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { color: '#F8FAFC', fontSize: 16, fontWeight: '700' },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#0B1120',
    borderRadius: 999,
    padding: 3,
    gap: 4,
  },
  toggleBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  toggleBtnActive: { backgroundColor: '#38BDF8' },
  toggleText: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  toggleTextActive: { color: '#0F172A' },
  svgWrap: { alignItems: 'center' },
  emptyBox: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  emptyText: { color: '#64748B', fontSize: 13, textAlign: 'center', lineHeight: 19 },
});
