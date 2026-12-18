import { StyleSheet, View } from "react-native";

import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { GlassCard } from "../../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../../theme/theme";
import { formatReading } from "../../sensors/formatReading";
import { cardStyles } from "./cardStyles";

type WeightCardProps = {
  weight: number | null;
};

export function WeightCard({ weight }: Readonly<WeightCardProps>) {
  return (
    <GlassCard variant="regular" style={styles.weightCard}>
      <View style={cardStyles.cardTopRowCompact}>
        <View style={styles.iconBadgeSuccess}>
          <AppIcon name="weight" color={colors.success} size={22} />
        </View>
        <AppText style={cardStyles.cardLabel}>WEIGHT</AppText>
      </View>
      <View style={styles.weightValueRow}>
        <AppText style={styles.weightValue}>{formatReading(weight)}</AppText>
        <AppText style={styles.weightUnit}>g</AppText>
      </View>
      {weight === null ? (
        <AppText style={cardStyles.hint}>Waiting for a weight reading</AppText>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  weightCard: {
    flex: 1,
    minHeight: 218,
    padding: spacing.xxl,
  },
  iconBadgeSuccess: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.successSurface,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  weightValueRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  weightValue: {
    color: colors.text,
    fontSize: typography.size.title,
    lineHeight: 40,
    fontWeight: typography.weight.black,
    letterSpacing: -1.2,
  },
  weightUnit: {
    color: colors.success,
    fontSize: typography.size.subtitle,
    fontWeight: typography.weight.semibold,
    marginTop: 4,
    marginLeft: spacing.sm,
  },
});
