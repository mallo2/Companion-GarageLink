import { StyleSheet, View } from "react-native";

import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { GlassCard } from "../../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../../theme/theme";
import { formatReading } from "../../sensors/formatReading";
import type { ReadingStatus } from "../dashboardData";
import { cardStyles } from "./cardStyles";
import { Metric } from "./Metric";

const READING_LABELS: Record<ReadingStatus, string> = {
  simulated: "SIMULATED",
  offline: "OFFLINE",
  live: "LIVE",
};

function averageOf(values: readonly number[]): number | undefined {
  if (!values.length) return undefined;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function formatRange(values: readonly number[]): string {
  if (!values.length) return "—";
  return `${formatReading(Math.min(...values))}–${formatReading(Math.max(...values))}°`;
}

type TemperatureCardProps = {
  temperature: number | null;
  history: readonly number[];
  status: ReadingStatus;
};

export function TemperatureCard({
  temperature,
  history,
  status,
}: Readonly<TemperatureCardProps>) {
  const average = averageOf(history);
  const range = formatRange(history);

  return (
    <GlassCard variant="accent" elevated style={styles.temperatureCard}>
      <View style={styles.cardTopRow}>
        <View style={styles.iconBadgeAccent}>
          <AppIcon name="thermometer" color={colors.primaryBright} size={22} />
        </View>
        <View style={styles.livePill}>
          <View style={styles.liveDot} />
          <AppText style={styles.liveText}>{READING_LABELS[status]}</AppText>
        </View>
      </View>

      <AppText style={cardStyles.cardLabel}>CURRENT TEMPERATURE</AppText>
      <View style={styles.temperatureRow}>
        <AppText style={styles.temperatureValue}>
          {formatReading(temperature)}
        </AppText>
        <AppText style={styles.temperatureUnit}>°C</AppText>
      </View>
      <AppText style={cardStyles.hint}>
        {temperature === null
          ? "Waiting for a temperature reading"
          : "Refreshes automatically"}
      </AppText>

      <View style={styles.temperatureSummary}>
        <Metric label="AVERAGE" value={`${formatReading(average)}°`} />
        <View style={styles.temperatureMetricDivider} />
        <Metric label="RANGE" value={range} />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  temperatureCard: {
    flex: 1.55,
    minHeight: 446,
    padding: spacing.xxl,
    overflow: "hidden",
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xxl,
  },
  iconBadgeAccent: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySurface,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.round,
    backgroundColor: colors.cyanSurface,
    borderWidth: 1,
    borderColor: colors.cyanBorder,
    paddingHorizontal: spacing.md,
    minHeight: 28,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.cyan,
    marginRight: spacing.sm,
  },
  liveText: {
    color: colors.cyan,
    fontSize: 9,
    fontWeight: typography.weight.black,
    letterSpacing: 1.2,
  },
  temperatureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: spacing.sm,
  },
  temperatureValue: {
    color: colors.text,
    fontSize: typography.size.display,
    lineHeight: 72,
    fontWeight: typography.weight.black,
    letterSpacing: -3,
  },
  temperatureUnit: {
    color: colors.primaryBright,
    fontSize: 22,
    fontWeight: typography.weight.semibold,
    marginTop: 8,
    marginLeft: spacing.sm,
  },
  temperatureSummary: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: spacing.xxl,
  },
  temperatureMetricDivider: {
    width: 1,
    height: 42,
    backgroundColor: colors.borderStrong,
    marginHorizontal: spacing.lg,
  },
});
