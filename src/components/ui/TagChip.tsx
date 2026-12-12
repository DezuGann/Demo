import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export interface TagChipProps {
  /** Variante semántica */
  variant?: 'calm' | 'warm' | 'alert' | 'info' | 'neutral' | 'pixel';
  /** Tamaño */
  size?: 'sm' | 'md';
  /** Estado seleccionado */
  selected?: boolean;
  /** Handler de press */
  onPress?: () => void;
  /** Contenido (texto) */
  children: React.ReactNode;
  /** Icono izquierdo */
  leftIcon?: React.ReactNode;
  /** Icono derecho */
  rightIcon?: React.ReactNode;
  /** Estilo adicional */
  style?: StyleProp<ViewStyle>;
}

const SIZE_CONFIG: Record<
  'sm' | 'md',
  {
    minHeight: number;
    paddingHorizontal: number;
    font: typeof Typography.displayXS | typeof Typography.displaySM;
  }
> = {
  sm: { minHeight: 26, paddingHorizontal: Spacing.two, font: Typography.displayXS },
  md: { minHeight: 34, paddingHorizontal: Spacing.three, font: Typography.displayXS },
};

interface VariantConfig {
  backgroundColor: string;
  textColor: string;
  borderColor: string;
}

const VARIANT_CONFIG: Record<NonNullable<TagChipProps['variant']>, VariantConfig> = {
  calm: {
    backgroundColor: Colors.accentCalmSoft,
    textColor: Colors.accentCalm,
    borderColor: Colors.accentCalmBorder,
  },
  warm: {
    backgroundColor: Colors.accentWarmSoft,
    textColor: Colors.accentWarm,
    borderColor: '#FBBF2455',
  },
  alert: {
    backgroundColor: Colors.accentAlertSoft,
    textColor: Colors.accentAlert,
    borderColor: Colors.accentAlertBorder,
  },
  info: {
    backgroundColor: Colors.accentInfoSoft,
    textColor: Colors.accentInfo,
    borderColor: Colors.accentInfoBorder,
  },
  neutral: {
    backgroundColor: Colors.bgElevated,
    textColor: Colors.textSecondary,
    borderColor: Colors.borderSubtle,
  },
  pixel: {
    backgroundColor: Colors.bgSurface,
    textColor: Colors.textPrimary,
    borderColor: Colors.borderPixel,
  },
};

export function TagChip({
  variant = 'neutral',
  size = 'md',
  selected = false,
  onPress,
  children,
  leftIcon,
  rightIcon,
  style,
}: TagChipProps) {
  const sizeConfig = SIZE_CONFIG[size];
  const variantConfig = VARIANT_CONFIG[variant];

  const chipStyle: ViewStyle = {
    minHeight: sizeConfig.minHeight,
    paddingHorizontal: sizeConfig.paddingHorizontal,
    backgroundColor: selected ? Colors.accentCalmSoft : variantConfig.backgroundColor,
    borderWidth: 1,
    borderColor: selected ? Colors.accentCalm : variantConfig.borderColor,
  };

  const content = (
    <View style={styles.inner}>
      {leftIcon}
      <Text
        style={[
          sizeConfig.font,
          { color: selected ? Colors.accentCalm : variantConfig.textColor },
        ]}>
        {children}
      </Text>
      {rightIcon}
    </View>
  );

  if (onPress) {
    const handlePress = () => {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
      onPress();
    };

    return (
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        style={({ pressed }) => [
          styles.container,
          chipStyle,
          pressed && styles.pressed,
          style,
        ]}>
        {content}
      </Pressable>
    );
  }

  return <View style={[styles.container, chipStyle, style]}>{content}</View>;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});
