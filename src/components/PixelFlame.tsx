import React, { useEffect, useRef } from 'react';
import { Animated, Platform, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { FlameLevel } from '@/constants/streakRewards';

interface PixelFlameProps {
  level: FlameLevel;
  size?: number;
}

// Matriz pixel-art 10x12 (0: transparente, 1: borde/primario, 2: medio/secundario, 3: núcleo brillante)
const FLAME_GRID: number[][] = [
  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 2, 1, 0, 0, 0, 0],
  [0, 0, 0, 1, 2, 2, 1, 0, 0, 0],
  [0, 0, 1, 2, 2, 2, 1, 0, 0, 0],
  [0, 1, 2, 2, 3, 2, 2, 1, 0, 0],
  [0, 1, 2, 3, 3, 3, 2, 1, 0, 0],
  [1, 2, 2, 3, 3, 3, 2, 2, 1, 0],
  [1, 2, 3, 3, 3, 3, 3, 2, 1, 0],
  [1, 2, 3, 3, 3, 3, 3, 2, 1, 0],
  [0, 1, 2, 3, 3, 3, 2, 1, 0, 0],
  [0, 0, 1, 2, 2, 2, 1, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 0, 0, 0, 0],
];

export function PixelFlame({ level, size = 84 }: PixelFlameProps) {
  const pulse = useRef(new Animated.Value(1)).current;
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.07,
          duration: 900,
          useNativeDriver: useNative,
        }),
        Animated.timing(pulse, {
          toValue: 0.97,
          duration: 900,
          useNativeDriver: useNative,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, useNative]);

  const cols = 10;
  const rows = 12;
  const cell = size / rows;
  const width = cols * cell;

  const colorMap: Record<number, string> = {
    1: level.primaryColor,
    2: level.secondaryColor,
    3: level.coreColor,
  };

  return (
    <Animated.View style={{ transform: [{ scale: pulse }], alignItems: 'center' }}>
      <View>
        <Svg width={width} height={size}>
          {FLAME_GRID.map((row, y) =>
            row.map((val, x) => {
              if (val === 0) return null;
              return (
                <Rect
                  key={`${x}-${y}`}
                  x={x * cell}
                  y={y * cell}
                  width={cell + 0.4}
                  height={cell + 0.4}
                  fill={colorMap[val]}
                />
              );
            })
          )}
        </Svg>
      </View>
    </Animated.View>
  );
}
