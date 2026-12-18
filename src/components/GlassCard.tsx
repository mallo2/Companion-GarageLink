import type { PropsWithChildren } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";

import { glass, radii, shadows } from "../theme/theme";

type GlassVariant = keyof typeof glass;

type GlassCardProps = PropsWithChildren<{
  variant?: GlassVariant;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
}>;

export function GlassCard({
  children,
  variant = "regular",
  style,
  elevated = false,
}: GlassCardProps) {
  return (
    <View
      style={[
        styles.card,
        glass[variant],
        elevated ? shadows.elevated : shadows.soft,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    borderWidth: 1,
    position: "relative",
  },
});
