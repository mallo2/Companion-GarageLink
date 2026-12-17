import { StyleSheet, View } from "react-native";

import { spacing } from "../../theme/theme";
import { ParticlesCard } from "./components/ParticlesCard";
import { SystemHealthCard } from "./components/SystemHealthCard";
import { TemperatureCard } from "./components/TemperatureCard";
import type { DashboardData, ReadingStatus } from "./dashboardData";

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
  sideColumn: {
    flex: 1,
    gap: spacing.lg,
  },
});
