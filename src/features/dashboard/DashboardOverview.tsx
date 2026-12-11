import { StyleSheet, View } from "react-native";

import type { HealthState, HealthStatus } from "../../api/health";
import { PARTICLE_CHANNELS, type ParticlesReading } from "../../api/sensors";
import { AppIcon } from "../../components/AppIcon";
import { AppText } from "../../components/AppText";
import { GlassCard } from "../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../theme/theme";
import { formatReading } from "../sensors/formatReading";
import type { DashboardData, ReadingStatus } from "./dashboardData";

const HEALTH_APPEARANCE = {
  OK: {
    color: colors.success,
    surface: colors.successSurface,
    border: colors.successBorder,
  },
  DOWN: {
    color: colors.danger,
    surface: colors.dangerSurface,
    border: colors.dangerBorder,
  },
  UNKNOWN: {
    color: colors.textMuted,
    surface: colors.surfaceSoft,
    border: colors.borderStrong,
  },
};

const READING_LABELS = {
  simulated: "SIMULATED",
  offline: "OFFLINE",
  live: "LIVE",
};

type MetricProps = {
  label: string;
  value: string;
};

function Metric({ label, value }: Readonly<MetricProps>) {
  return (
    <View style={styles.metric}>
      <AppText style={styles.metricLabel}>{label}</AppText>
      <AppText style={styles.metricValue}>{value}</AppText>
    </View>
  );
}

type TemperatureCardProps = {
  temperature: number | null;
  history: readonly number[];
  status: ReadingStatus;
};

function TemperatureCard({
  temperature,
  history,
  status,
}: Readonly<TemperatureCardProps>) {
  const average = history.length
    ? history.reduce((sum, value) => sum + value, 0) / history.length
    : undefined;
  const range = history.length
    ? `${formatReading(Math.min(...history))}–${formatReading(Math.max(...history))}°`
    : "—";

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

      <AppText style={styles.cardLabel}>CURRENT TEMPERATURE</AppText>
      <View style={styles.temperatureRow}>
        <AppText style={styles.temperatureValue}>
          {formatReading(temperature)}
        </AppText>
        <AppText style={styles.temperatureUnit}>°C</AppText>
      </View>
      <AppText style={styles.temperatureHint}>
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

function SystemHealthCard({ health }: Readonly<{ health: HealthStatus }>) {
  const operational = health.server === "OK" && health.arduino === "OK";
  const appearance = HEALTH_APPEARANCE[
    health.server === "DOWN" ? health.server : health.arduino
  ];

  return (
    <GlassCard variant="strong" style={styles.statusCard}>
      <View style={styles.cardTopRowCompact}>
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
      <AppText style={styles.cardLabel}>SYSTEM HEALTH</AppText>
      <View style={styles.healthList}>
        <HealthRow name="Server" state={health.server} />
        <View style={styles.healthDivider} />
        <HealthRow name="Arduino" state={health.arduino} />
      </View>
    </GlassCard>
  );
}

function ParticlesCard({
  particles,
}: Readonly<{ particles: ParticlesReading | null }>) {
  return (
    <GlassCard variant="regular" style={styles.particlesCard}>
      <View style={styles.cardTopRowCompact}>
        <View style={styles.iconBadgeWarning}>
          <AppIcon name="particles" color={colors.warning} size={22} />
        </View>
        <AppText style={styles.cardLabel}>PARTICLES</AppText>
      </View>
      <View style={styles.particlesValueRow}>
        {PARTICLE_CHANNELS.map((channel) => (
          <Metric
            key={channel}
            label={channel.toUpperCase()}
            value={formatReading(particles?.[channel])}
          />
        ))}
      </View>
      {particles === null ? (
        <AppText style={styles.temperatureHint}>
          Waiting for a particle reading
        </AppText>
      ) : null}
    </GlassCard>
  );
}

type DashboardOverviewProps = {
  data: DashboardData;
  compact: boolean;
  status: ReadingStatus;
};

export function DashboardOverview({
  data,
  compact,
  status,
}: Readonly<DashboardOverviewProps>) {
  return (
    <View style={[styles.featureGrid, !compact && styles.featureGridWide]}>
      <TemperatureCard
        temperature={data.temperature}
        history={data.temperatureHistory.map(({ value }) => value)}
        status={status}
      />
      <View style={styles.sideColumn}>
        <SystemHealthCard health={data.health} />
        <ParticlesCard particles={data.particles} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  featureGrid: {
    gap: spacing.lg,
  },
  featureGridWide: {
    flexDirection: "row",
    alignItems: "stretch",
  },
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
  cardTopRowCompact: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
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
    borderColor: "rgba(103,232,249,0.18)",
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
  cardLabel: {
    color: colors.textMuted,
    fontSize: typography.size.caption,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.label,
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
  temperatureHint: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    lineHeight: 19,
  },
  temperatureSummary: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: spacing.xxl,
  },
  metric: {
    flex: 1,
  },
  temperatureMetricDivider: {
    width: 1,
    height: 42,
    backgroundColor: colors.borderStrong,
    marginHorizontal: spacing.lg,
  },
  metricLabel: {
    color: colors.textFaint,
    fontSize: 9,
    fontWeight: typography.weight.bold,
    letterSpacing: 1,
  },
  metricValue: {
    color: colors.textSoft,
    fontSize: typography.size.heading,
    fontWeight: typography.weight.bold,
    marginTop: spacing.sm,
  },
  sideColumn: {
    flex: 1,
    gap: spacing.lg,
  },
  statusCard: {
    flex: 1,
    minHeight: 210,
    padding: spacing.xxl,
  },
  particlesCard: {
    flex: 1,
    minHeight: 218,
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
  iconBadgeWarning: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.warningSurface,
    borderWidth: 1,
    borderColor: "rgba(247,200,115,0.28)",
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
  particlesValueRow: {
    flexDirection: "row",
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
});
