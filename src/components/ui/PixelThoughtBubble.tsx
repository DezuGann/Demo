import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Spacing, Typography } from '@/constants/theme';

export interface PixelThoughtBubbleProps {
  /** Texto dentro del globo */
  text: string;
  /** Etiqueta superior opcional (ej. "BROTE") */
  label?: string;
  /** Color de acento para la etiqueta/detalle */
  accentColor?: string;
  /** Dirección de la colita del globo hacia Brote */
  tailDirection?: 'down' | 'left' | 'down-right';
  /** Mostrar botón de cierre visual */
  showDismiss?: boolean;
  /** Alinear texto al centro */
  centered?: boolean;
  /** Estilo adicional del contenedor */
  style?: StyleProp<ViewStyle>;
}

const P = 4; // Tamaño del bloque pixel-art (4px)
const TAIL_H = 16; // Altura de la colita inferior

/**
 * Construye un globo de cómic pixel-art con esquinas redondeadas en 4 escalones
 * y colita triangular pixelada integrada (igual al estilo retro 16-bit).
 */
function buildComicBubblePath(
  w: number,
  h: number,
  tailDirection: 'down' | 'left' | 'down-right'
): string {
  // Snap a múltiplos de P para bordes nítidos
  const snap = (v: number) => Math.round(v / P) * P;
  const x0 = tailDirection === 'left' ? P * 4 : P;
  const x1 = snap(Math.max(x0 + P * 12, w - P));
  const y0 = P;
  const y1 = snap(Math.max(y0 + P * 8, h - (tailDirection === 'left' ? P : TAIL_H)));

  // Posición de la colita cuando apunta abajo
  const tailX =
    tailDirection === 'down-right'
      ? snap(x1 - P * 8)
      : snap((x0 + x1) / 2 - P * 2);

  const parts: string[] = [
    // Arriba-izquierda (4 escalones redondeados)
    `M ${x0 + P * 4} ${y0}`,
    `H ${x1 - P * 4}`,
    // Arriba-derecha
    `V ${y0 + P}`,
    `H ${x1 - P * 2}`,
    `V ${y0 + P * 2}`,
    `H ${x1 - P}`,
    `V ${y0 + P * 4}`,
    `H ${x1}`,
    // Lado derecho
    `V ${y1 - P * 4}`,
    // Abajo-derecha
    `H ${x1 - P}`,
    `V ${y1 - P * 2}`,
    `H ${x1 - P * 2}`,
    `V ${y1 - P}`,
    `H ${x1 - P * 4}`,
    `V ${y1}`,
  ];

  if (tailDirection === 'down' || tailDirection === 'down-right') {
    // Colita pixelada apuntando abajo-izquierda o abajo-derecha
    if (tailDirection === 'down-right') {
      parts.push(
        `H ${tailX + P * 3}`,
        `V ${y1 + P}`,
        `H ${tailX + P * 4}`,
        `V ${y1 + P * 2}`,
        `H ${tailX + P * 5}`,
        `V ${y1 + P * 4}`,
        `H ${tailX + P * 3}`,
        `V ${y1 + P * 3}`,
        `H ${tailX + P * 2}`,
        `V ${y1 + P * 2}`,
        `H ${tailX + P}`,
        `V ${y1 + P}`,
        `H ${tailX}`,
        `V ${y1}`
      );
    } else {
      parts.push(
        `H ${tailX + P * 4}`,
        `V ${y1 + P}`,
        `H ${tailX + P * 3}`,
        `V ${y1 + P * 2}`,
        `H ${tailX + P * 2}`,
        `V ${y1 + P * 3}`,
        `H ${tailX + P}`,
        `V ${y1 + P * 4}`,
        `H ${tailX}`,
        `V ${y1}`
      );
    }
  }

  parts.push(
    // Base inferior hasta esquina abajo-izquierda
    `H ${x0 + P * 4}`,
    `V ${y1 - P}`,
    `H ${x0 + P * 2}`,
    `V ${y1 - P * 2}`,
    `H ${x0 + P}`,
    `V ${y1 - P * 4}`,
    `H ${x0}`
  );

  if (tailDirection === 'left') {
    const ty = snap((y0 + y1) / 2);
    parts.push(
      `V ${ty + P * 2}`,
      `H ${x0 - P}`,
      `V ${ty + P}`,
      `H ${x0 - P * 3}`,
      `V ${ty}`,
      `H ${x0 - P}`,
      `V ${ty - P}`,
      `H ${x0}`
    );
  }

  parts.push(
    // Lado izquierdo hacia arriba-izquierda
    `V ${y0 + P * 4}`,
    `H ${x0 + P}`,
    `V ${y0 + P * 2}`,
    `H ${x0 + P * 2}`,
    `V ${y0 + P}`,
    `H ${x0 + P * 4}`,
    `V ${y0}`,
    'Z'
  );

  return parts.join(' ');
}

/**
 * Construye el sombreado interior retro (borde derecho + inferior) dentro del globo.
 */
function buildInnerShadePath(
  w: number,
  h: number,
  tailDirection: 'down' | 'left' | 'down-right'
): string {
  const snap = (v: number) => Math.round(v / P) * P;
  const x0 = tailDirection === 'left' ? P * 4 : P;
  const x1 = snap(Math.max(x0 + P * 12, w - P));
  const y0 = P;
  const y1 = snap(Math.max(y0 + P * 8, h - (tailDirection === 'left' ? P : TAIL_H)));

  return [
    `M ${x1 - P * 3} ${y0 + P}`,
    `H ${x1 - P * 2}`,
    `V ${y0 + P * 2}`,
    `H ${x1 - P}`,
    `V ${y0 + P * 4}`,
    `H ${x1}`,
    `V ${y1 - P * 4}`,
    `H ${x1 - P}`,
    `V ${y1 - P * 2}`,
    `H ${x1 - P * 2}`,
    `V ${y1 - P}`,
    `H ${x1 - P * 4}`,
    `V ${y1}`,
    `H ${x0 + P * 4}`,
    `V ${y1 - P}`,
    `H ${x0 + P * 2}`,
    `V ${y1 - P * 2}`,
    `H ${x0 + P}`,
    `V ${y1 - P * 3}`,
    `H ${x0 + P * 2}`,
    `V ${y1 - P * 2}`,
    `H ${x1 - P * 4}`,
    `V ${y1 - P * 3}`,
    `H ${x1 - P * 2}`,
    `V ${y1 - P * 4}`,
    `H ${x1 - P}`,
    `V ${y0 + P * 4}`,
    `H ${x1 - P * 2}`,
    `V ${y0 + P * 2}`,
    `H ${x1 - P * 3}`,
    'Z',
  ].join(' ');
}

/**
 * Globo de cómic pixel-art blanco con sombreado interior retro y colita integrada.
 */
export function PixelThoughtBubble({
  text,
  label,
  accentColor = '#059669',
  tailDirection = 'down',
  showDismiss = false,
  centered = false,
  style,
}: PixelThoughtBubbleProps) {
  const [size, setSize] = useState({ width: 232, height: 80 });

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    const roundedW = Math.max(140, Math.ceil(width / P) * P);
    const roundedH = Math.max(64, Math.ceil(height / P) * P);
    if (roundedW !== size.width || roundedH !== size.height) {
      setSize({ width: roundedW, height: roundedH });
    }
  };

  const bubblePath = useMemo(
    () => buildComicBubblePath(size.width, size.height, tailDirection),
    [size.width, size.height, tailDirection]
  );

  const shadePath = useMemo(
    () => buildInnerShadePath(size.width, size.height, tailDirection),
    [size.width, size.height, tailDirection]
  );

  return (
    <View style={[styles.wrapper, tailDirection === 'left' && styles.flexOne, style]} onLayout={handleLayout}>
      <Svg
        width={size.width + P}
        height={size.height + P}
        style={styles.svgBg}
        pointerEvents="none">
        {/* Relleno blanco puro principal */}
        <Path d={bubblePath} fill="#FFFFFF" />
        {/* Sombreado interior celeste-menta estilo cómic pixel */}
        <Path d={shadePath} fill="#99DFDF" />
        {/* Contorno negro pixel-art grueso */}
        <Path
          d={bubblePath}
          fill="none"
          stroke="#000000"
          strokeWidth={P}
          strokeLinejoin="miter"
        />
      </Svg>

      <View
        style={[
          styles.contentPad,
          tailDirection === 'left' ? styles.padLeftTail : styles.padBottomTail,
        ]}>
        {label ? (
          <View style={styles.headerRow}>
            <View style={[styles.pixelDot, { backgroundColor: accentColor }]} />
            <Text style={[styles.labelText, { color: accentColor }]}>{label}</Text>
            {showDismiss ? (
              <View style={styles.dismissBadge}>
                <Text style={styles.dismissText}>X</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <Text style={[styles.bodyText, centered && styles.bodyCentered]}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    maxWidth: '100%',
  },
  flexOne: {
    flex: 1,
  },
  svgBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 0,
  },
  contentPad: {
    position: 'relative',
    zIndex: 1,
    gap: 4,
  },
  padBottomTail: {
    paddingHorizontal: Spacing.four + 4,
    paddingTop: Spacing.three + 2,
    paddingBottom: Spacing.three + TAIL_H,
  },
  padLeftTail: {
    paddingLeft: Spacing.four + P * 4,
    paddingRight: Spacing.four + 2,
    paddingVertical: Spacing.three + 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  pixelDot: {
    width: 6,
    height: 6,
  },
  labelText: {
    ...Typography.displayXS,
    fontSize: 9,
    flex: 1,
    letterSpacing: 0.6,
  },
  dismissBadge: {
    backgroundColor: '#FB7185',
    borderWidth: 1.5,
    borderColor: '#0A0D14',
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissText: {
    ...Typography.displayXS,
    fontSize: 10,
    lineHeight: 13,
    color: '#FFFFFF',
  },
  bodyText: {
    ...Typography.bodySM,
    color: '#000000',
  },
  bodyCentered: {
    textAlign: 'center',
  },
});
