import { Pressable, StyleSheet, View } from "react-native";

import type { HistoryReading } from "../../api/sensors";
import { AppIcon } from "../../components/AppIcon";
import { AppText } from "../../components/AppText";
import { GlassCard } from "../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../theme/theme";
import { formatReading } from "../sensors/formatReading";
import type { ReadingStatus } from "./dashboardData";

const SYNC_TITLES = {
  simulated: "Simulation running",
  offline: "Last known readings",
  live: "Live data synced",
};

type DemoModeToggleProps = {
  enabled: boolean;
  onToggle: () => void;
};

export function DemoModeToggle({
  enabled,
  onToggle,
}: Readonly<DemoModeToggleProps>) {
  return (
    <Pressable
      accessibilityLabel="Demo mode"
      accessibilityRole="switch"
      accessibilityState={{ checked: enabled }}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.demoButton,
        enabled && styles.demoButtonActive,
        pressed && styles.demoButtonPressed,
      ]}
    >
      <View style={[styles.demoIcon, enabled && styles.demoIconActive]}>
        <AppIcon
          name="signal"
          color={enabled ? colors.warning : colors.textMuted}
          size={18}
        />
      </View>
      <View style={styles.demoContent}>
        <AppText style={styles.demoTitle}>
          {enabled ? "Demo mode is on" : "Demo mode"}
        </AppText>
        <AppText style={styles.demoText}>
          {enabled
            ? "Showing simulated readings and tools. Turn off demo mode to see live data."
            : "Try the dashboard offline with sample data."}
        </AppText>
      </View>
      <View style={[styles.demoSwitch, enabled && styles.demoSwitchActive]}>
        <View style={[styles.demoThumb, enabled && styles.demoThumbActive]} />
      </View>
    </Pressable>
  );
}

type DashboardConnectionProps = {
  error: string | null;
  loading: boolean;
};

export function DashboardConnection({
  error,
  loading,
}: Readonly<DashboardConnectionProps>) {
  if (error) {
    return (
      <GlassCard style={styles.errorCard}>
        <View style={styles.errorDot} />
        <View style={styles.errorContent}>
          <AppText style={styles.errorTitle}>Connection lost</AppText>
          <AppText style={styles.errorText}>
            {error} You can switch to demo mode.
          </AppText>
        </View>
      </GlassCard>
    );
  }

  if (!loading) return null;

  return (
    <GlassCard variant="strong" style={styles.loadingCard}>
      <View style={styles.loadingIcon}>
        <AppIcon name="signal" color={colors.primaryBright} size={22} />
      </View>
      <View>
        <AppText style={styles.loadingTitle}>Connecting to sensors</AppText>
        <AppText style={styles.loadingText}>
          Loading sensor readings and tool inventory…
        </AppText>
      </View>
    </GlassCard>
  );
}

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
  demoButton: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  demoButtonActive: {
    backgroundColor: colors.warningSurface,
    borderColor: "rgba(247,200,115,0.28)",
  },
  demoButtonPressed: {
    opacity: 0.75,
  },
  demoIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSoft,
    marginRight: spacing.md,
  },
  demoIconActive: {
    backgroundColor: colors.warningSurface,
  },
  demoContent: {
    flex: 1,
  },
  demoTitle: {
    color: colors.textSoft,
    fontSize: typography.size.small,
    fontWeight: typography.weight.bold,
  },
  demoText: {
    color: colors.textFaint,
    fontSize: 11,
    marginTop: 3,
  },
  demoSwitch: {
    width: 42,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surfaceHighlight,
    padding: 3,
    marginLeft: spacing.md,
  },
  demoSwitchActive: {
    backgroundColor: colors.warning,
  },
  demoThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.textMuted,
  },
  demoThumbActive: {
    backgroundColor: colors.canvas,
    transform: [{ translateX: 18 }],
  },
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
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.dangerSurface,
    borderColor: colors.dangerBorder,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  errorDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.danger,
    marginRight: spacing.md,
  },
  errorContent: {
    flex: 1,
  },
  errorTitle: {
    color: colors.text,
    fontSize: typography.size.small,
    fontWeight: typography.weight.bold,
  },
  errorText: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  loadingCard: {
    minHeight: 120,
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.xxl,
  },
  loadingIcon: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySurface,
    marginRight: spacing.lg,
  },
  loadingTitle: {
    color: colors.text,
    fontSize: typography.size.body,
    fontWeight: typography.weight.bold,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    marginTop: spacing.xs,
  },
});
