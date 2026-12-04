import { Text, TextInput } from 'react-native';

export const PIXEL_FONT_REGULAR = 'Silkscreen_400Regular';
export const PIXEL_FONT_BOLD = 'Silkscreen_700Bold';

let applied = false;

/**
 * Aplica la fuente pixel-art de forma global a Text y TextInput,
 * manteniendo una apariencia consistente sin depender del tema del dispositivo.
 */
export function applyGlobalPixelFont() {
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
