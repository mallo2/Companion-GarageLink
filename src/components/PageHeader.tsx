import React from "react";
import { StyleSheet, View } from "react-native";

import { colors, radii, spacing, typography } from "../theme/theme";
import { AppText } from "./AppText";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
};

export function PageHeader({ eyebrow, title, subtitle }: Readonly<PageHeaderProps>) {
  return (
    <View style={styles.container}>
      <View style={styles.eyebrowPill}>
        <View style={styles.eyebrowDot} />
        <AppText style={styles.eyebrow}>{eyebrow}</AppText>
      </View>
      <AppText style={styles.title}>{title}</AppText>
      {subtitle ? (
        <AppText style={styles.subtitle}>{subtitle}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.xxxl,
  },
  eyebrowPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    minHeight: 28,
    borderRadius: radii.round,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  eyebrowDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.cyan,
    marginRight: spacing.sm,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: typography.size.caption,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.label,
  },
  title: {
    color: colors.text,
    fontSize: typography.size.title,
    lineHeight: 42,
    fontWeight: typography.weight.black,
    letterSpacing: typography.tracking.title,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.size.body,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
});
