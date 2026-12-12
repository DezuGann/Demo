import { View, type ViewProps } from 'react-native';

import { Colors } from '@/constants/theme';

type ColorKey = keyof typeof Colors;

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ColorKey;
};

export function ThemedView({ style, type, ...otherProps }: ThemedViewProps) {
  const bg = type ? Colors[type] : Colors.bgBase;
  const resolvedBg = typeof bg === 'string' ? bg : Colors.bgBase;

  return <View style={[{ backgroundColor: resolvedBg }, style]} {...otherProps} />;
}
