import { Text, TextInput } from 'react-native';

import { PIXEL_FONT_REGULAR } from '@/constants/theme';

let applied = false;

/**
 * Aplica la fuente pixel-art de forma global a Text y TextInput,
 * manteniendo una apariencia retro consistente en toda la aplicación.
 */
export function applyGlobalPixelFont(): void {
  if (applied) return;
  applied = true;

  const TextAny = Text as typeof Text & { defaultProps?: { style?: unknown } };
  TextAny.defaultProps = TextAny.defaultProps ?? {};
  TextAny.defaultProps.style = [
    { fontFamily: PIXEL_FONT_REGULAR },
    TextAny.defaultProps.style,
  ];

  const InputAny = TextInput as typeof TextInput & {
    defaultProps?: { style?: unknown };
  };
  InputAny.defaultProps = InputAny.defaultProps ?? {};
  InputAny.defaultProps.style = [
    { fontFamily: PIXEL_FONT_REGULAR },
    InputAny.defaultProps.style,
  ];
}

export const pixelFontStyle = { fontFamily: PIXEL_FONT_REGULAR } as const;
export const pixelFontBoldStyle = { fontFamily: 'Silkscreen_700Bold' } as const;
