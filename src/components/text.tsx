import type { ComponentProps } from 'react';
import {
  Text as NativeText,
  TextInput as NativeTextInput,
  StyleSheet,
  type StyleProp,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { Fonts, MAX_FONT_SCALE, scaleFont } from '@/constants/theme';

// Applies the app's size rule, keeping any line height in step with its font size
const scaled = (style: StyleProp<TextStyle>): TextStyle | undefined => {
  const flat = StyleSheet.flatten(style);
  if (!flat?.fontSize) return flat ?? undefined;

  const fontSize = scaleFont(flat.fontSize);
  const lineHeight =
    flat.lineHeight === undefined
      ? undefined
      : Math.round(flat.lineHeight * (fontSize / flat.fontSize));
  return { ...flat, fontSize, ...(lineHeight !== undefined && { lineHeight }) };
};

export function Text({ style, maxFontSizeMultiplier = MAX_FONT_SCALE, ...props }: TextProps) {
  return (
    <NativeText
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[{ fontFamily: Fonts.body }, scaled(style)]}
    />
  );
}

// React 19 passes ref as an ordinary prop, so it travels through with the rest
export function TextInput({
  style,
  maxFontSizeMultiplier = MAX_FONT_SCALE,
  ...props
}: ComponentProps<typeof NativeTextInput>) {
  return (
    <NativeTextInput
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={scaled(style)}
    />
  );
}
