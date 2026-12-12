import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';

/**
 * Exposes the full Over It design system tokens.
 * The app operates in a single cozy nocturnal theme.
 */
export function useTheme() {
  return {
    colors: Colors,
    typography: Typography,
    spacing: Spacing,
    radius: Radius,
    shadows: Shadows,
    // Legacy aliases for backwards compatibility
    text: Colors.textPrimary,
    background: Colors.bgBase,
    backgroundElement: Colors.bgSurface,
    backgroundSelected: Colors.bgElevated,
    textSecondary: Colors.textSecondary,
  } as const;
}
