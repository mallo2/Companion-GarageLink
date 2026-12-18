import { StyleSheet, View } from "react-native";

import type { HealthState, HealthStatus } from "../../../api/health";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { GlassCard } from "../../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../../theme/theme";
import { getHealthAppearance, HEALTH_APPEARANCE } from "../healthAppearance";
import { cardStyles } from "./cardStyles";

type HealthRowProps = {
  name: string;
  state: HealthState;
};

function HealthRow({ name, state }: Readonly<HealthRowProps>) {
  const { color } = HEALTH_APPEARANCE[state];

  return (
    <View style={styles.healthRow}>
      <AppText style={styles.healthName}>{name}</AppText>
      <View style={styles.healthValue}>
        <View style={[styles.healthDot, { backgroundColor: color }]} />
        <AppText style={[styles.healthStatus, { color }]}>{state}</AppText>
      </View>
    </View>
  );
}

type SystemHealthCardProps = {
  health: HealthStatus;
};

export function SystemHealthCard({ health }: Readonly<SystemHealthCardProps>) {
  const operational = health.server === "OK" && health.arduino === "OK";
  const appearance = getHealthAppearance(health);

  return (
    <GlassCard variant="strong" style={styles.statusCard}>
      <View style={cardStyles.cardTopRowCompact}>
        <View
          style={[
            styles.healthIcon,
            {
              backgroundColor: appearance.surface,
              borderColor: appearance.border,
            },
          ]}
        >
          <AppIcon name="server" color={appearance.color} size={21} />
        </View>
        <View style={styles.healthPill}>
          <View style={[styles.healthDot, { backgroundColor: appearance.color }]} />
          <AppText style={[styles.healthPillText, { color: appearance.color }]}>
            {operational ? "OPERATIONAL" : "NEEDS ATTENTION"}
          </AppText>
        </View>
      </View>
      <AppText style={cardStyles.cardLabel}>SYSTEM HEALTH</AppText>
      <View style={styles.healthList}>
        <HealthRow name="Server" state={health.server} />
        <View style={styles.healthDivider} />
        <HealthRow name="Arduino" state={health.arduino} />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    flex: 1,
    minHeight: 210,
    padding: spacing.xxl,
  },
  healthIcon: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  healthPill: {
    flexDirection: "row",
    alignItems: "center",
  },
  healthDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.sm,
  },
  healthPillText: {
    fontSize: 9,
    fontWeight: typography.weight.black,
    letterSpacing: 1.1,
  },
  healthList: {
    marginTop: spacing.md,
  },
  healthRow: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  healthName: {
    color: colors.textSoft,
    fontSize: typography.size.small,
    fontWeight: typography.weight.semibold,
  },
  healthValue: {
    flexDirection: "row",
    alignItems: "center",
  },
  healthStatus: {
    fontSize: 10,
    fontWeight: typography.weight.black,
    letterSpacing: 1,
  },
  healthDivider: {
    height: 1,
    backgroundColor: colors.border,
  },
});
