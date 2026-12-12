/**
 * Design tokens for Over It — "Cozy Retro / Pixel Editorial Nocturno".
 *
 * Architecture reference: docs/UI_DESIGN_SYSTEM.md
 * - Palette: semantic tokens (dark/cozy palette, no light-mode defaults)
 * - Spacing: 4/8pt scale
 * - Typography: Silkscreen for display/short labels; system sans for body/text
 * - Borders: 1px nítido + tokens for pixel double-stroke
 */

import '@/global.css';

import { Platform } from 'react-native';

/* ------------------------------------------------------------------ */
/* Colors                                                              */
/* ------------------------------------------------------------------ */

export const Colors = {
  // Fondos con subtono índigo/ciruela nocturno (opuesto en círculo cromático al verde de Brote)
  bgBase: '#0C0A18',
  bgSurface: '#141125',
  bgElevated: '#1C1833',
  bgOverlay: '#0C0A18CC',
  borderSubtle: '#292347',
  borderAccent: '#3E356B',
  borderPixel: '#312A54',
  textPrimary: '#F1EFFA',
  textSecondary: '#A49EC2',
  textMuted: '#6D668F',
  textInverse: '#0C0A18',
  accentCalm: '#34D399',
  accentCalmSoft: '#34D39922',
  accentCalmBorder: '#34D39955',
  accentWarm: '#FBBF24',
  accentWarmSoft: '#FBBF2422',
  accentAlert: '#FB7185',
  accentAlertSoft: '#FB718522',
  accentAlertBorder: '#FB718555',
  accentInfo: '#818CF8',
  accentInfoSoft: '#818CF822',
  accentInfoBorder: '#818CF855',
  pressOverlay: '#FFFFFF1A',
  pressOverlayDark: '#00000033',
  focusRing: '#34D399',
  disabledOpacity: 0.38,
} as const;

export type ThemeColor =
  | 'bgBase'
  | 'bgSurface'
  | 'bgElevated'
  | 'bgOverlay'
  | 'borderSubtle'
  | 'borderAccent'
  | 'borderPixel'
  | 'textPrimary'
  | 'textSecondary'
  | 'textMuted'
  | 'textInverse'
  | 'accentCalm'
  | 'accentCalmSoft'
  | 'accentCalmBorder'
  | 'accentWarm'
  | 'accentWarmSoft'
  | 'accentAlert'
  | 'accentAlertSoft'
  | 'accentAlertBorder'
  | 'accentInfo'
  | 'accentInfoSoft'
  | 'accentInfoBorder'
  | 'pressOverlay'
  | 'pressOverlayDark'
  | 'focusRing'
  | 'disabledOpacity';

/* ------------------------------------------------------------------ */
/* Fonts                                                              */
/* ------------------------------------------------------------------ */

export const PIXEL_FONT_REGULAR = 'Silkscreen_400Regular';
export const PIXEL_FONT_BOLD = 'Silkscreen_700Bold';

/** Pixel-art font stack for body copy, inputs, articles, diary. */
export const BodyFontFamily = PIXEL_FONT_REGULAR;

/** Pixel-art font stack for numeric displays (timers, counters). */
export const MonoFontFamily = PIXEL_FONT_REGULAR;

export interface TypographyTokens {
  /** Short labels, counters, badges, tabs, action buttons. */
  displayXS: { fontSize: number; lineHeight: number; fontWeight: '700' | '400'; fontFamily: typeof PIXEL_FONT_BOLD | typeof PIXEL_FONT_REGULAR | undefined };
  displaySM: { fontSize: number; lineHeight: number; fontWeight: '700' | '400'; fontFamily: typeof PIXEL_FONT_BOLD | typeof PIXEL_FONT_REGULAR | undefined };
  displayMD: { fontSize: number; lineHeight: number; fontWeight: '700' | '400'; fontFamily: typeof PIXEL_FONT_BOLD | typeof PIXEL_FONT_REGULAR | undefined };
  displayLG: { fontSize: number; lineHeight: number; fontWeight: '700' | '400'; fontFamily: typeof PIXEL_FONT_BOLD | typeof PIXEL_FONT_REGULAR | undefined };
  bodyXS: { fontSize: number; lineHeight: number; fontWeight: '400' | '500' | '600' | '700'; fontFamily: string | undefined };
  bodySM: { fontSize: number; lineHeight: number; fontWeight: '400' | '500' | '600' | '700'; fontFamily: string | undefined };
  bodyMD: { fontSize: number; lineHeight: number; fontWeight: '400' | '500' | '600' | '700'; fontFamily: string | undefined };
  bodyLG: { fontSize: number; lineHeight: number; fontWeight: '400' | '500' | '600' | '700'; fontFamily: string | undefined };
  monoMD: { fontSize: number; lineHeight: number; fontWeight: '400' | '500' | '600' | '700'; fontFamily: string | undefined };
  monoLG: { fontSize: number; lineHeight: number; fontWeight: '400' | '500' | '600' | '700'; fontFamily: string | undefined };
}

export const Typography: TypographyTokens = {
  // Display: Silkscreen, short labels/counters/badges/tabs/action buttons
  displayXS: { fontSize: 11, lineHeight: 16, fontWeight: '700', fontFamily: PIXEL_FONT_BOLD },
  displaySM: { fontSize: 14, lineHeight: 20, fontWeight: '700', fontFamily: PIXEL_FONT_BOLD },
  displayMD: { fontSize: 18, lineHeight: 24, fontWeight: '700', fontFamily: PIXEL_FONT_BOLD },
  displayLG: { fontSize: 24, lineHeight: 32, fontWeight: '700', fontFamily: PIXEL_FONT_BOLD },
  // Body: Silkscreen pixel-art ajustada para legibilidad en móvil
  bodyXS: { fontSize: 9, lineHeight: 14, fontWeight: '400', fontFamily: BodyFontFamily },
  bodySM: { fontSize: 11, lineHeight: 17, fontWeight: '400', fontFamily: BodyFontFamily },
  bodyMD: { fontSize: 12, lineHeight: 19, fontWeight: '400', fontFamily: BodyFontFamily },
  bodyLG: { fontSize: 14, lineHeight: 22, fontWeight: '400', fontFamily: BodyFontFamily },
  // Mono for numeric displays (timers, counters)
  monoMD: { fontSize: 14, lineHeight: 20, fontWeight: '400', fontFamily: MonoFontFamily },
  monoLG: { fontSize: 16, lineHeight: 24, fontWeight: '400', fontFamily: MonoFontFamily },
};

// Backwards-compatible export: Screens previously used `Fonts.sans` etc.
export const Fonts = {
  sans: BodyFontFamily ?? 'system-ui',
  mono: MonoFontFamily ?? 'monospace',
};

/* ------------------------------------------------------------------ */
/* Spacing (4/8pt scale)                                              */
/* ------------------------------------------------------------------ */

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
  seven: 48,
  eight: 64,
} as const;

/* ------------------------------------------------------------------ */
/* Radius                                                            */
/* ------------------------------------------------------------------ */

export const Radius = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
} as const;

/* ------------------------------------------------------------------ */
/* Shadows (native only; web uses box-shadow via Platform)           */
/* ------------------------------------------------------------------ */

export interface ShadowToken {
  elevation: number;
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  blurRadius: number;
  spreadDistance: number;
}

export const Shadows = {
  level1: {
    elevation: 1,
    shadowColor: 'rgba(0, 0, 0, 0.35)',
    shadowOffset: { width: 0, height: 1 },
    blurRadius: 2,
    spreadDistance: 0,
  } as ShadowToken,
  level2: {
    elevation: 4,
    shadowColor: 'rgba(0, 0, 0, 0.45)',
    shadowOffset: { width: 0, height: 4 },
    blurRadius: 12,
    spreadDistance: 0,
  } as ShadowToken,
  level3: {
    elevation: 8,
    shadowColor: 'rgba(0, 0, 0, 0.5)',
    shadowOffset: { width: 0, height: 8 },
    blurRadius: 24,
    spreadDistance: 0,
  } as ShadowToken,
};

/* ------------------------------------------------------------------ */
/* Legacy compat (kept for existing imports)                        */
/* ------------------------------------------------------------------ */

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 680;

export const ColorsLegacy = {
  light: {
    text: '#E8EBF0',
    background: '#0A0D14',
    backgroundElement: '#10151D',
    backgroundSelected: '#161C26',
    textSecondary: '#8B95A3',
  },
  dark: {
    text: '#E8EBF0',
    background: '#0A0D14',
    backgroundElement: '#10151D',
    backgroundSelected: '#161C26',
    textSecondary: '#8B95A3',
  },
} as const;

export type ThemeColorLegacy = keyof typeof ColorsLegacy.light & keyof typeof ColorsLegacy.dark;
