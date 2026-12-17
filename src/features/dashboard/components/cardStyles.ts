import { StyleSheet } from "react-native";

import { colors, spacing, typography } from "../../../theme/theme";

export const cardStyles = StyleSheet.create({
  cardLabel: {
    color: colors.textMuted,
    fontSize: typography.size.caption,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.label,
  },
  cardTopRowCompact: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
  },
  hint: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    lineHeight: 19,
  },
});
