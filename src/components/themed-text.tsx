import { StyleSheet, Text, type TextProps } from 'react-native';

import { Colors, Typography } from '@/constants/theme';

type ColorKey = keyof typeof Colors;

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ColorKey;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const colorValue = themeColor ? Colors[themeColor] : Colors.textPrimary;
  const resolvedColor = typeof colorValue === 'string' ? colorValue : Colors.textPrimary;

  return <Text style={[{ color: resolvedColor }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  small: {
    ...Typography.bodySM,
  },
  smallBold: {
    ...Typography.displayXS,
  },
  default: {
    ...Typography.bodyMD,
  },
  title: {
    ...Typography.displayLG,
  },
  subtitle: {
    ...Typography.displayMD,
  },
  link: {
    ...Typography.bodySM,
    color: Colors.accentCalm,
  },
  linkPrimary: {
    ...Typography.bodySM,
    color: Colors.accentInfo,
  },
  code: {
    ...Typography.monoMD,
  },
});
