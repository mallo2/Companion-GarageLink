import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
} from "react-native";

const ANDROID_FONT_SCALE = 0.92;
const ANDROID_MAX_FONT_SIZE_MULTIPLIER = 1.15;

function getAndroidTypographyStyle(style: TextProps["style"]): TextStyle | undefined {
  if (Platform.OS !== "android") return undefined;

  const flattenedStyle = StyleSheet.flatten(style);

  return {
    fontSize:
      typeof flattenedStyle?.fontSize === "number"
        ? Math.round(flattenedStyle.fontSize * ANDROID_FONT_SCALE)
        : undefined,
    lineHeight:
      typeof flattenedStyle?.lineHeight === "number"
        ? Math.round(flattenedStyle.lineHeight * ANDROID_FONT_SCALE)
        : undefined,
  };
}

export function AppText({
  maxFontSizeMultiplier,
  style,
  ...props
}: Readonly<TextProps>) {
  const androidTypographyStyle = getAndroidTypographyStyle(style);

  return (
    <Text
      {...props}
      maxFontSizeMultiplier={
        Platform.OS === "android"
          ? (maxFontSizeMultiplier ?? ANDROID_MAX_FONT_SIZE_MULTIPLIER)
          : maxFontSizeMultiplier
      }
      style={[styles.text, style, androidTypographyStyle]}
    />
  );
}

const styles = StyleSheet.create({
  text: Platform.select({
    android: {
      includeFontPadding: false,
    },
    default: {},
  }),
});
