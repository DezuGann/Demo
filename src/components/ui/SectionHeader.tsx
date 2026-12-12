import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export interface SectionHeaderProps {
  /** Título principal de la sección */
  title: string;
  /** Subtítulo opcional */
  subtitle?: string;
  /** Eyebrow opcional (ej. "DÍA 7/30 • ESTABILIZACIÓN") */
  eyebrow?: string;
  /** Acción opcional en la esquina superior derecha */
  action?: {
    label: string;
    onPress: () => void;
    icon?: React.ReactNode;
  };
}

/**
 * Cabecera de sección con jerarquía editorial: eyebrow + title (Silkscreen) + subtitle (Sans).
 */
export function SectionHeader({
  title,
  subtitle,
  eyebrow,
  action,
}: SectionHeaderProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.textColumn}>
        {eyebrow ? (
          <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>
        ) : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {action ? (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionPressed,
          ]}>
          {action.icon}
          <Text style={styles.actionText}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  textColumn: {
    flex: 1,
    gap: Spacing.one,
  },
  eyebrow: {
    ...Typography.displayXS,
    color: Colors.accentCalm,
    letterSpacing: 0.8,
  },
  title: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.borderAccent,
    borderRadius: Radius.sm,
    minHeight: 32,
    paddingHorizontal: Spacing.three,
  },
  actionPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  actionText: {
    ...Typography.displayXS,
    color: Colors.accentCalm,
  },
});
