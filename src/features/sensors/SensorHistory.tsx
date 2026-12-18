import { Pressable, StyleSheet, View } from "react-native";

import {
  PARTICLE_CHANNELS,
  type HistoryReading,
  type ParticleChannel,
  type ParticlesReading,
} from "../../api/sensors";
import { AppText } from "../../components/AppText";
import { colors, radii, spacing, typography } from "../../theme/theme";
import { SensorTrend } from "./SensorTrend";

type SensorHistoryProps = {
  temperatureHistory: readonly HistoryReading<number>[];
  particlesHistory: readonly HistoryReading<ParticlesReading>[];
  weightHistory: readonly HistoryReading<number>[];
  compact: boolean;
  particleChannel: ParticleChannel;
  onSelectParticleChannel: (channel: ParticleChannel) => void;
};

export function SensorHistory({
  temperatureHistory,
  particlesHistory,
  weightHistory,
  compact,
  particleChannel,
  onSelectParticleChannel,
}: Readonly<SensorHistoryProps>) {
  const particleReadings = particlesHistory.map(({ value, time }) => ({
    value: value[particleChannel],
    time,
  }));

  return (
    <>
      <View style={styles.trendHeading}>
        <AppText style={styles.trendTitle}>Sensor trends</AppText>
        <AppText style={styles.trendSubtitle}>
          Select a point on a chart to inspect the reading.
        </AppText>
      </View>

      <View style={[styles.historyGrid, !compact && styles.historyGridWide]}>
        <SensorTrend
          title="Temperature"
          icon="thermometer"
          readings={temperatureHistory}
          unit="°C"
          style={!compact && styles.historyCardWide}
        />
        <SensorTrend
          title="Particles"
          icon="particles"
          readings={particleReadings}
          chartLabel={`Particles ${particleChannel.toUpperCase()}`}
          color={colors.warning}
          style={!compact && styles.historyCardWide}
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
                onPress={() => onSelectParticleChannel(channel)}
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
        <SensorTrend
          title="Weight"
          icon="weight"
          readings={weightHistory}
          unit="g"
          color={colors.success}
          style={!compact && styles.historyCardWide}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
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
    marginTop: spacing.lg,
    gap: spacing.lg,
  },
  historyGridWide: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  historyCardWide: {
    flex: 1,
  },
});
