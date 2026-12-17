import { StyleSheet, View } from "react-native";

import { PARTICLE_CHANNELS, type ParticlesReading } from "../../../api/sensors";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { GlassCard } from "../../../components/GlassCard";
import { colors, radii, spacing } from "../../../theme/theme";
import { formatReading } from "../../sensors/formatReading";
import { cardStyles } from "./cardStyles";
import { Metric } from "./Metric";

type ParticlesCardProps = {
  particles: ParticlesReading | null;
};

export function ParticlesCard({ particles }: Readonly<ParticlesCardProps>) {
  return (
    <GlassCard variant="regular" style={styles.particlesCard}>
      <View style={cardStyles.cardTopRowCompact}>
        <View style={styles.iconBadgeWarning}>
          <AppIcon name="particles" color={colors.warning} size={22} />
        </View>
        <AppText style={cardStyles.cardLabel}>PARTICLES</AppText>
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
        <AppText style={cardStyles.hint}>Waiting for a particle reading</AppText>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  particlesCard: {
    flex: 1,
    minHeight: 218,
    padding: spacing.xxl,
  },
  iconBadgeWarning: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.warningSurface,
    borderWidth: 1,
    borderColor: colors.warningBorder,
  },
  particlesValueRow: {
    flexDirection: "row",
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
});
