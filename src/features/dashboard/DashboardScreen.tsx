import { useIsFocused } from "expo-router";
import { useState } from "react";
import { useWindowDimensions } from "react-native";

import type { ParticleChannel } from "../../api/sensors";
import { PageHeader } from "../../components/PageHeader";
import { Screen } from "../../components/Screen";
import { useAppIsActive } from "../../hooks/useAppIsActive";
import { SensorHistory } from "../sensors/SensorHistory";
import { ToolInventory } from "../tools/ToolInventory";
import { DashboardOverview } from "./DashboardOverview";
import { DashboardConnection } from "./components/DashboardConnection";
import { DashboardSyncStatus } from "./components/DashboardSyncStatus";
import { DemoModeToggle } from "./components/DemoModeToggle";
import { getReadingStatus } from "./dashboardData";
import { useDashboardData } from "./useDashboardData";

export function DashboardScreen() {
  const { width } = useWindowDimensions();
  const focused = useIsFocused();
  const foreground = useAppIsActive();
  const active = focused && foreground;
  const compact = width < 900;
  const [particleChannel, setParticleChannel] = useState<ParticleChannel>("fp");
  const { data, error, refreshing, onRefresh, demoMode, toggleDemoMode } =
    useDashboardData(active);
  const status = getReadingStatus(demoMode, error);

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <PageHeader
        eyebrow={demoMode ? "SIMULATION" : "LIVE MONITORING"}
        title="Dashboard"
        subtitle="Temperature, particle and weight readings and tool inventory for your garage."
      />
      <DemoModeToggle enabled={demoMode} onToggle={toggleDemoMode} />
      <DashboardConnection error={error} loading={!data} />

      {data ? (
        <DashboardOverview data={data} compact={compact} status={status} />
      ) : null}
      <ToolInventory
        tools={data?.tools}
        notificationsEnabled={focused && !demoMode}
        active={active}
      />
      {data ? (
        <>
          <SensorHistory
            key={demoMode ? "demo" : "live"}
            temperatureHistory={data.temperatureHistory}
            particlesHistory={data.particlesHistory}
            weightHistory={data.weightHistory}
            compact={compact}
            particleChannel={particleChannel}
            onSelectParticleChannel={setParticleChannel}
          />
          <DashboardSyncStatus
            status={status}
            temperatureHistory={data.temperatureHistory}
          />
        </>
      ) : null}
    </Screen>
  );
}
