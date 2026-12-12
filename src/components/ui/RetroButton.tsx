import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export interface RetroButtonProps {
  /** Variante semántica */
  variant?: 'primary' | 'secondary' | 'ghost' | 'alert' | 'warm';
  /** Tamaño */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Ancho completo */
  fullWidth?: boolean;
  /** Estado de carga */
  loading?: boolean;
  /** Deshabilitado */
  disabled?: boolean;
  /** Icono a la izquierda */
  leftIcon?: React.ReactNode;
  /** Icono a la derecha */
  rightIcon?: React.ReactNode;
  /** Contenido (texto) */
  children: React.ReactNode;
  /** Callback de press */
  onPress: () => void;
  /** Feedback háptico */
  haptic?: 'light' | 'medium' | 'heavy' | 'none';
  /** Estilo adicional */
  style?: StyleProp<ViewStyle>;
}

const SIZE_CONFIG: Record<
  NonNullable<RetroButtonProps['size']>,
  {
    minHeight: number;
    paddingHorizontal: number;
    borderRadius: number;
    font: typeof Typography.displaySM | typeof Typography.displayMD;
  }
> = {
  sm: {
    minHeight: 36,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.sm,
    font: Typography.displayXS as typeof Typography.displaySM,
  },
  md: {
    minHeight: 46,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.md,
    font: Typography.displaySM,
  },
  lg: {
    minHeight: 54,
    paddingHorizontal: Spacing.five,
    borderRadius: Radius.md,
    font: Typography.displaySM,
  },
  xl: {
    minHeight: 60,
    paddingHorizontal: Spacing.five,
    borderRadius: Radius.lg,
    font: Typography.displayMD,
  },
};

const VARIANT_CONFIG: Record<
  NonNullable<RetroButtonProps['variant']>,
  {
    backgroundColor: string;
    textColor: string;
    borderColor?: string;
  }
> = {
  primary: {
    backgroundColor: Colors.accentCalm,
    textColor: Colors.textInverse,
  },
  secondary: {
    backgroundColor: Colors.bgElevated,
    textColor: Colors.textPrimary,
    borderColor: Colors.borderAccent,
  },
  ghost: {
    backgroundColor: 'transparent',
    textColor: Colors.accentCalm,
  },
  alert: {
    backgroundColor: Colors.accentAlert,
    textColor: Colors.textInverse,
  },
  warm: {
    backgroundColor: Colors.accentWarm,
    textColor: Colors.textInverse,
  },
};

export function RetroButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  children,
  onPress,
  haptic = 'medium',
  style,
}: RetroButtonProps) {
  const sizeConfig = SIZE_CONFIG[size];
  const variantConfig = VARIANT_CONFIG[variant];
  const isInteractive = !disabled && !loading;

  const handlePress = () => {
    if (!isInteractive) return;
    if (haptic !== 'none' && Platform.OS !== 'web') {
      const styleMap = {
        light: Haptics.ImpactFeedbackStyle.Light,
        medium: Haptics.ImpactFeedbackStyle.Medium,
        heavy: Haptics.ImpactFeedbackStyle.Heavy,
      };
      Haptics.impactAsync(styleMap[haptic]).catch(() => {});
    }
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={!isInteractive}
      accessibilityRole="button"
      accessibilityState={{ disabled: !isInteractive, busy: loading }}
      style={({ pressed }) => [
        styles.container,
        {
          minHeight: sizeConfig.minHeight,
          paddingHorizontal: sizeConfig.paddingHorizontal,
          borderRadius: sizeConfig.borderRadius,
          backgroundColor: variantConfig.backgroundColor,
          borderWidth: variantConfig.borderColor ? 1 : 0,
          borderColor: variantConfig.borderColor,
        },
        fullWidth && styles.fullWidth,
        isInteractive && pressed && styles.pressed,
        !isInteractive && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={variantConfig.textColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.iconWrap}>{leftIcon}</View> : null}
          <Text
            numberOfLines={1}
            style={[
              sizeConfig.font,
              styles.text,
              { color: variantConfig.textColor },
            ]}>
            {children}
          </Text>
          {rightIcon ? <View style={styles.iconWrap}>{rightIcon}</View> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  text: {
    flexShrink: 1,
    textAlign: 'center',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.97 }],
  },
  disabled: {
    opacity: Colors.disabledOpacity,
  },
});
