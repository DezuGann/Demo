import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

export interface RetroCardProps {
  /** Variante visual */
  variant?: 'default' | 'elevated' | 'pixel' | 'outline';
  /** Relleno interno */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Contenido */
  children: React.ReactNode;
  /** Estilo adicional */
  style?: StyleProp<ViewStyle>;
  /** Handler opcional para tarjetas interactivas */
  onPress?: () => void;
}

const PADDING_MAP: Record<NonNullable<RetroCardProps['padding']>, number> = {
  none: 0,
  sm: Spacing.three,
  md: Spacing.four,
  lg: Spacing.five,
};

const RADIUS_MAP: Record<NonNullable<RetroCardProps['variant']>, number> = {
  default: Radius.md,
  elevated: Radius.md,
  pixel: Radius.lg,
  outline: Radius.lg,
};

const BG_MAP: Record<NonNullable<RetroCardProps['variant']>, string> = {
  default: Colors.bgSurface,
  elevated: Colors.bgElevated,
  pixel: Colors.bgSurface,
  outline: 'transparent',
};

const BORDER_MAP: Record<NonNullable<RetroCardProps['variant']>, string> = {
  default: Colors.borderSubtle,
  elevated: Colors.borderAccent,
  pixel: Colors.borderSubtle,
  outline: Colors.borderAccent,
};

export function RetroCard({
  variant = 'default',
  padding: paddingProp = 'md',
  children,
  style,
  onPress,
}: RetroCardProps) {
  const padding = PADDING_MAP[paddingProp];
  const borderRadius = RADIUS_MAP[variant];
  const backgroundColor = BG_MAP[variant];
  const borderColor = BORDER_MAP[variant];
  const borderWidth = variant === 'outline' ? 1.5 : 1;

  const baseStyle: ViewStyle = {
    backgroundColor,
    borderRadius,
    borderWidth,
    borderColor,
    overflow: 'hidden',
  };

  const innerContent = (
    <>
      {variant === 'pixel' && <View pointerEvents="none" style={styles.pixelInner} />}
      {padding > 0 ? <View style={{ padding }}>{children}</View> : children}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [baseStyle, pressed && styles.pressed, style]}>
        {innerContent}
      </Pressable>
    );
  }

  return <View style={[baseStyle, style]}>{innerContent}</View>;
}

const styles = StyleSheet.create({
  pixelInner: {
    position: 'absolute',
    top: 2,
    right: 2,
    bottom: 2,
    left: 2,
    borderWidth: 1,
    borderColor: Colors.borderPixel,
    borderRadius: Radius.lg - 2,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
