import { StyleSheet, View } from "react-native";

import type { HistoryReading } from "../../../api/sensors";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { GlassCard } from "../../../components/GlassCard";
import { colors, spacing, typography } from "../../../theme/theme";
import { formatReading } from "../../sensors/formatReading";
import type { ReadingStatus } from "../dashboardData";

const SYNC_TITLES: Record<ReadingStatus, string> = {
  simulated: "Simulation running",
  offline: "Last known readings",
  live: "Live data synced",
};

type DashboardSyncStatusProps = {
  status: ReadingStatus;
  temperatureHistory: readonly HistoryReading<number>[];
};

export function DashboardSyncStatus({
  status,
  temperatureHistory,
}: Readonly<DashboardSyncStatusProps>) {
  const latestTemperature = temperatureHistory.at(-1)?.value;
  const count = temperatureHistory.length;

  return (
    <GlassCard variant="subtle" style={styles.syncCard}>
      <View style={styles.syncIcon}>
        <AppIcon name="signal" color={colors.cyan} size={17} />
      </View>
      <View style={styles.syncContent}>
        <AppText style={styles.syncTitle}>{SYNC_TITLES[status]}</AppText>
        <AppText numberOfLines={2} style={styles.syncText}>
          {latestTemperature === undefined
            ? "Waiting for the first temperature reading."
            : `${count} ${count === 1 ? "reading" : "readings"} · Latest ${formatReading(latestTemperature, "°C")}`}
        </AppText>
      </View>
      <View
        style={[
          styles.syncStatus,
          status === "offline" && styles.syncStatusOffline,
        ]}
      />
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  syncCard: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    marginTop: spacing.lg,
  },
  syncIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cyanSurface,
    marginRight: spacing.md,
  },
  syncContent: {
    flex: 1,
    minWidth: 0,
  },
  syncTitle: {
    color: colors.textSoft,
    fontSize: typography.size.small,
    fontWeight: typography.weight.bold,
  },
  syncText: {
    color: colors.textFaint,
    fontSize: 12,
    marginTop: 3,
  },
  syncStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginLeft: spacing.md,
  },
  syncStatusOffline: {
    backgroundColor: colors.danger,
  },
});
