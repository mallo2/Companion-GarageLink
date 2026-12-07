import React, { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import { AppIcon } from "../components/AppIcon";
import { AppText } from "../components/AppText";
import { GlassCard } from "../components/GlassCard";
import { PageHeader } from "../components/PageHeader";
import { Screen } from "../components/Screen";
import { SensorTrend } from "../components/SensorTrend";
import { useDashboardData } from "../hooks/useDashboardData";
import { useToolAvailabilityNotifications } from "../hooks/useToolAvailabilityNotifications";
import type { GarageTool, HealthState } from "../service/api";
import { colors, radii, spacing, typography } from "../theme/theme";

function getHealthAppearance(state: HealthState) {
  if (state === "OK") {
    return {
      label: "OK",
      color: colors.success,
      surface: colors.successSurface,
      border: colors.successBorder,
    };
  }

  if (state === "DOWN") {
    return {
      label: "DOWN",
      color: colors.danger,
      surface: colors.dangerSurface,
      border: colors.dangerBorder,
    };
  }

  return {
    label: "UNKNOWN",
    color: colors.textMuted,
    surface: colors.surfaceSoft,
    border: colors.borderStrong,
  };
}

const PARTICLE_CHANNELS = ["ufp", "fp", "p"] as const;
type ParticleChannel = (typeof PARTICLE_CHANNELS)[number];

type ToolRowProps = {
  tool: GarageTool;
  last: boolean;
  notificationEnabled: boolean;
  notificationPending: boolean;
  onToggleNotification?: (tag: string) => void;
};

function ToolRow({
  tool,
  last,
  notificationEnabled,
  notificationPending,
  onToggleNotification,
}: Readonly<ToolRowProps>) {
  const present = tool.present === true;
  const absent = tool.present === false;
  const statusColor = present
    ? colors.success
    : absent ? colors.danger : colors.textMuted;

  return (
    <View style={[styles.toolRow, last && styles.toolRowLast]}>
      <View style={styles.toolIdentity}>
        <View style={styles.toolIcon}>
          <AppIcon name="tools" color={colors.textMuted} size={17} />
        </View>
        <AppText
          numberOfLines={1}
          ellipsizeMode="tail"
          style={styles.toolName}
        >
          {tool.name}
        </AppText>
      </View>
      <View style={styles.toolActions}>
        <View style={styles.toolStatus}>
          <View style={[styles.toolDot, { backgroundColor: statusColor }]} />
          <AppText
            numberOfLines={1}
            style={[styles.toolStatusText, { color: statusColor }]}
          >
            {present ? "Present" : absent ? "Absent" : "Unknown"}
          </AppText>
        </View>
        {absent && onToggleNotification ? (
          <Pressable
            accessibilityHint={
              notificationEnabled
                ? "Disables notifications for this tool’s return."
                : "Sends a notification when this tool returns to the garage."
            }
            accessibilityLabel={
              notificationEnabled
                ? `Turn off the return alert for ${tool.name}`
                : `Set a return alert for ${tool.name}`
            }
            accessibilityRole="button"
            accessibilityState={{
              busy: notificationPending,
              selected: notificationEnabled,
            }}
            disabled={notificationPending}
            hitSlop={6}
            onPress={() => onToggleNotification(tool.name)}
            style={({ pressed }) => [
              styles.notificationButton,
              notificationEnabled && styles.notificationButtonActive,
              (pressed || notificationPending) &&
                styles.notificationButtonPressed,
            ]}
          >
            <AppIcon
              name="bell"
              color={
                notificationEnabled ? colors.primaryBright : colors.textMuted
              }
              size={18}
            />
            {notificationEnabled ? (
              <View style={styles.notificationActiveDot} />
            ) : null}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function DashboardScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 900;
  const [particleChannel, setParticleChannel] = useState<ParticleChannel>("fp");
  const {
    data,
    error,
    refreshing,
    onRefresh,
    demoMode,
    toggleDemoMode,
  } = useDashboardData();
  const { pendingTools, toggleToolWatch, watchedTools } =
    useToolAvailabilityNotifications(!demoMode);

  const handleToggleToolNotification = async (toolName: string) => {
    try {
      const result = await toggleToolWatch(toolName);

      if (result === "denied") {
        Alert.alert(
          "Notifications are off",
          "Allow notifications in your device settings to receive tool return alerts.",
        );
      } else if (result === "unsupported") {
        Alert.alert(
          "Android only",
          "Use the Android app to get an alert when this tool returns.",
        );
      }
    } catch (error) {
      Alert.alert(
        "Alert unavailable",
        error instanceof Error
          ? error.message
          : "Couldn’t update this alert. Please try again.",
      );
    }
  };

  const temperatureHistory = data?.temperatureHistory ?? [];
  const particlesHistory =
    data?.particlesHistory.map((reading) => reading[particleChannel]) ?? [];
  const latestTemperature = temperatureHistory.at(-1);
  const averageTemperature = temperatureHistory.length
    ? temperatureHistory.reduce((sum, value) => sum + value, 0) /
      temperatureHistory.length
    : undefined;
  const minimumTemperature = temperatureHistory.length
    ? Math.min(...temperatureHistory)
    : undefined;
  const maximumTemperature = temperatureHistory.length
    ? Math.max(...temperatureHistory)
    : undefined;
  const presentTools = data?.tools.filter((tool) => tool.present).length ?? 0;
  const serverHealth = getHealthAppearance(data?.health.server ?? "UNKNOWN");
  const arduinoHealth = getHealthAppearance(data?.health.arduino ?? "UNKNOWN");
  const systemHealthy =
    data?.health.server === "OK" && data.health.arduino === "OK";
  const systemStatus = systemHealthy
    ? serverHealth
    : data?.health.server === "DOWN"
      ? serverHealth
      : arduinoHealth;

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <PageHeader
        eyebrow={demoMode ? "SIMULATION" : "LIVE MONITORING"}
        title="Dashboard"
        subtitle="Temperature, particle readings and tool inventory for your garage."
      />

      <Pressable
        accessibilityLabel="Demo mode"
        accessibilityRole="switch"
        accessibilityState={{ checked: demoMode }}
        onPress={toggleDemoMode}
        style={({ pressed }) => [
          styles.demoButton,
          demoMode && styles.demoButtonActive,
          pressed && styles.demoButtonPressed,
        ]}
      >
        <View style={[styles.demoIcon, demoMode && styles.demoIconActive]}>
          <AppIcon
            name="signal"
            color={demoMode ? colors.warning : colors.textMuted}
            size={18}
          />
        </View>
        <View style={styles.demoContent}>
          <AppText style={styles.demoTitle}>
            {demoMode ? "Demo mode is on" : "Demo mode"}
          </AppText>
          <AppText style={styles.demoText}>
            {demoMode
              ? "Showing simulated readings and tools. Turn off demo mode to see live data."
              : "Try the dashboard offline with sample data."}
          </AppText>
        </View>
        <View style={[styles.demoSwitch, demoMode && styles.demoSwitchActive]}>
          <View style={[styles.demoThumb, demoMode && styles.demoThumbActive]} />
        </View>
      </Pressable>

      {error ? (
        <GlassCard style={styles.errorCard}>
          <View style={styles.errorDot} />
          <View style={styles.errorContent}>
            <AppText style={styles.errorTitle}>Connection lost</AppText>
            <AppText style={styles.errorText}>
              {error} You can switch to demo mode.
            </AppText>
          </View>
        </GlassCard>
      ) : null}

      {!data && !error ? (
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
      ) : data ? (
        <>
          <View style={[styles.featureGrid, !compact && styles.featureGridWide]}>
            <GlassCard variant="accent" elevated style={styles.temperatureCard}>
              <View style={styles.cardTopRow}>
                <View style={styles.iconBadgeAccent}>
                  <AppIcon
                    name="thermometer"
                    color={colors.primaryBright}
                    size={22}
                  />
                </View>
                <View style={styles.livePill}>
                  <View style={styles.liveDot} />
                  <AppText style={styles.liveText}>
                    {demoMode ? "SIMULATED" : error ? "OFFLINE" : "LIVE"}
                  </AppText>
                </View>
              </View>

              <AppText style={styles.cardLabel}>CURRENT TEMPERATURE</AppText>
              <View style={styles.temperatureRow}>
                <AppText style={styles.temperatureValue}>
                  {data.temperature?.toFixed(1) ?? "—"}
                </AppText>
                <AppText style={styles.temperatureUnit}>°C</AppText>
              </View>
              <AppText style={styles.temperatureHint}>
                {data.temperature === null
                  ? "Waiting for a temperature reading"
                  : "Updates every 2 seconds"}
              </AppText>

              <View style={styles.temperatureSummary}>
                <View style={styles.temperatureMetric}>
                  <AppText style={styles.temperatureMetricLabel}>AVERAGE</AppText>
                  <AppText style={styles.temperatureMetricValue}>
                    {averageTemperature?.toFixed(1) ?? "—"}°
                  </AppText>
                </View>
                <View style={styles.temperatureMetricDivider} />
                <View style={styles.temperatureMetric}>
                  <AppText style={styles.temperatureMetricLabel}>RANGE</AppText>
                  <AppText style={styles.temperatureMetricValue}>
                    {minimumTemperature === undefined || maximumTemperature === undefined
                      ? "—"
                      : `${minimumTemperature.toFixed(0)}–${maximumTemperature.toFixed(0)}°`}
                  </AppText>
                </View>
              </View>
            </GlassCard>

            <View style={styles.sideColumn}>
              <GlassCard variant="strong" style={styles.statusCard}>
                <View style={styles.cardTopRowCompact}>
                  <View
                    style={[
                      styles.healthIcon,
                      {
                        backgroundColor: systemStatus.surface,
                        borderColor: systemStatus.border,
                      },
                    ]}
                  >
                    <AppIcon name="server" color={systemStatus.color} size={21} />
                  </View>
                  <View style={styles.healthPill}>
                    <View
                      style={[
                        styles.healthDot,
                        { backgroundColor: systemStatus.color },
                      ]}
                    />
                    <AppText
                      style={[styles.healthPillText, { color: systemStatus.color }]}
                    >
                      {systemHealthy ? "OPERATIONAL" : "NEEDS ATTENTION"}
                    </AppText>
                  </View>
                </View>
                <AppText style={styles.cardLabel}>SYSTEM HEALTH</AppText>
                <View style={styles.healthList}>
                  <View style={styles.healthRow}>
                    <AppText style={styles.healthName}>Server</AppText>
                    <View style={styles.healthValue}>
                      <View
                        style={[
                          styles.healthDot,
                          { backgroundColor: serverHealth.color },
                        ]}
                      />
                      <AppText
                        style={[styles.healthStatus, { color: serverHealth.color }]}
                      >
                        {serverHealth.label}
                      </AppText>
                    </View>
                  </View>
                  <View style={styles.healthDivider} />
                  <View style={styles.healthRow}>
                    <AppText style={styles.healthName}>Arduino</AppText>
                    <View style={styles.healthValue}>
                      <View
                        style={[
                          styles.healthDot,
                          { backgroundColor: arduinoHealth.color },
                        ]}
                      />
                      <AppText
                        style={[styles.healthStatus, { color: arduinoHealth.color }]}
                      >
                        {arduinoHealth.label}
                      </AppText>
                    </View>
                  </View>
                </View>
              </GlassCard>

              <GlassCard variant="regular" style={styles.particlesCard}>
                <View style={styles.cardTopRowCompact}>
                  <View style={styles.iconBadgeWarning}>
                    <AppIcon name="particles" color={colors.warning} size={22} />
                  </View>
                  <AppText style={styles.cardLabel}>PARTICLES</AppText>
                </View>
                <View style={styles.particlesValueRow}>
                  {PARTICLE_CHANNELS.map((channel) => (
                    <View key={channel} style={styles.temperatureMetric}>
                      <AppText style={styles.temperatureMetricLabel}>
                        {channel.toUpperCase()}
                      </AppText>
                      <AppText style={styles.temperatureMetricValue}>
                        {data.particles?.[channel].toFixed(1) ?? "—"}
                      </AppText>
                    </View>
                  ))}
                </View>
                {data.particles === null ? (
                  <AppText style={styles.temperatureHint}>
                    Waiting for a particle reading
                  </AppText>
                ) : null}
              </GlassCard>
            </View>
          </View>

          <GlassCard variant="strong" style={styles.toolsCard}>
            <View style={styles.toolsHeader}>
              <View style={styles.toolsHeading}>
                <View style={styles.toolsHeaderIcon}>
                  <AppIcon name="tools" color={colors.primaryBright} size={21} />
                </View>
                <View style={styles.toolsHeadingText}>
                  <AppText style={styles.cardLabel}>RFID INVENTORY</AppText>
                  <AppText style={styles.toolsTitle}>Garage tools</AppText>
                </View>
              </View>
              <View style={styles.toolsCountPill}>
                <AppText numberOfLines={1} style={styles.toolsCountText}>
                  {presentTools} of {data.tools.length} present
                </AppText>
              </View>
            </View>

            {data.tools.length ? (
              data.tools.map((tool, index) => (
                <ToolRow
                  key={tool.name}
                  tool={tool}
                  last={index === data.tools.length - 1}
                  notificationEnabled={watchedTools.has(tool.name)}
                  notificationPending={pendingTools.has(tool.name)}
                  onToggleNotification={demoMode ? undefined : handleToggleToolNotification}
                />
              ))
            ) : (
              <AppText style={styles.toolsEmpty}>No tools registered yet.</AppText>
            )}
          </GlassCard>

          <View style={styles.trendHeading}>
            <AppText style={styles.trendTitle}>Sensor trends</AppText>
            <AppText style={styles.trendSubtitle}>
              Compare recent temperature and particle readings.
            </AppText>
          </View>

          <View style={[styles.historyGrid, !compact && styles.historyGridWide]}>
            <SensorTrend
              title="Temperature"
              icon="thermometer"
              values={temperatureHistory}
              unit="°C"
              labelCount={compact ? 3 : 5}
              accentColor="rgba(129, 140, 248, 0.44)"
              latestColor={colors.cyan}
              style={styles.historyCard}
            />
            <SensorTrend
              title="Particles"
              icon="particles"
              values={particlesHistory}
              labelCount={compact ? 3 : 5}
              accentColor="rgba(247, 200, 115, 0.42)"
              latestColor={colors.warning}
              style={styles.historyCard}
            >
              <View
                style={styles.channelPicker}
                accessibilityRole="radiogroup"
                accessibilityLabel="Particle channel"
              >
                {PARTICLE_CHANNELS.map((channel) => (
                  <Pressable
                    key={channel}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: channel === particleChannel }}
                    onPress={() => setParticleChannel(channel)}
                    style={[
                      styles.channelButton,
                      channel === particleChannel && styles.channelButtonSelected,
                    ]}
                  >
                    <AppText style={styles.channelLabel}>{channel.toUpperCase()}</AppText>
                  </Pressable>
                ))}
              </View>
            </SensorTrend>
          </View>

          <GlassCard variant="subtle" style={styles.syncCard}>
            <View style={styles.syncIcon}>
              <AppIcon name="signal" color={colors.cyan} size={17} />
            </View>
            <View style={styles.syncContent}>
              <AppText style={styles.syncTitle}>
                {demoMode
                  ? "Simulation running"
                  : error ? "Last known readings" : "Live data synced"}
              </AppText>
              <AppText numberOfLines={2} style={styles.syncText}>
                {latestTemperature === undefined
                  ? "Waiting for the first temperature reading."
                  : `${temperatureHistory.length} ${temperatureHistory.length === 1 ? "reading" : "readings"} · Latest ${latestTemperature.toFixed(1)} °C`}
              </AppText>
            </View>
            <View style={[styles.syncStatus, error && { backgroundColor: colors.danger }]} />
          </GlassCard>
        </>
      ) : null}
    </Screen>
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
  temperatureMetric: {
    flex: 1,
  },
  temperatureMetricDivider: {
    width: 1,
    height: 42,
    backgroundColor: colors.borderStrong,
    marginHorizontal: spacing.lg,
  },
  temperatureMetricLabel: {
    color: colors.textFaint,
    fontSize: 9,
    fontWeight: typography.weight.bold,
    letterSpacing: 1,
  },
  temperatureMetricValue: {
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
  channelPicker: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  channelButton: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
  },
  channelButtonSelected: {
    borderColor: colors.warning,
    backgroundColor: colors.warningSurface,
  },
  channelLabel: {
    color: colors.textSoft,
    fontSize: typography.size.small,
    fontWeight: typography.weight.semibold,
  },
  toolsCard: {
    padding: spacing.xxl,
    marginTop: spacing.lg,
  },
  toolsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  toolsHeading: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  toolsHeadingText: {
    flex: 1,
    minWidth: 0,
  },
  toolsHeaderIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySurface,
    marginRight: spacing.md,
  },
  toolsTitle: {
    color: colors.text,
    fontSize: typography.size.subtitle,
    fontWeight: typography.weight.bold,
    marginTop: spacing.xs,
  },
  toolsCountPill: {
    minHeight: 28,
    justifyContent: "center",
    flexShrink: 0,
    borderRadius: radii.round,
    backgroundColor: colors.successSurface,
    paddingHorizontal: spacing.md,
  },
  toolsCountText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: typography.weight.bold,
  },
  toolRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  toolRowLast: {
    borderBottomWidth: 0,
  },
  toolIdentity: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  toolIcon: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSoft,
    marginRight: spacing.md,
    flexShrink: 0,
  },
  toolName: {
    color: colors.textSoft,
    fontSize: typography.size.body,
    fontWeight: typography.weight.semibold,
    flex: 1,
    minWidth: 0,
  },
  toolStatus: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
  },
  toolActions: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    gap: spacing.sm,
    marginLeft: spacing.md,
  },
  toolDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  toolStatusText: {
    fontSize: 11,
    fontWeight: typography.weight.bold,
  },
  notificationButton: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSoft,
  },
  notificationButtonActive: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.primarySurface,
  },
  notificationButtonPressed: {
    opacity: 0.62,
  },
  notificationActiveDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  toolsEmpty: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    paddingVertical: spacing.xl,
  },
  trendHeading: {
    marginTop: spacing.xxxl,
  },
  trendTitle: {
    color: colors.text,
    fontSize: typography.size.subtitle,
    fontWeight: typography.weight.bold,
  },
  trendSubtitle: {
    color: colors.textFaint,
    fontSize: typography.size.small,
    marginTop: spacing.xs,
  },
  historyGrid: {
    gap: spacing.lg,
  },
  historyGridWide: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  historyCard: {
    flex: 1,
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
