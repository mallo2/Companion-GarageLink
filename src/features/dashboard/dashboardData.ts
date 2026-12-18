import { getHealth, type HealthStatus } from "../../api/health";
import {
  getParticles,
  getParticlesHistory,
  getTemperature,
  getTemperatureHistory,
  getWeight,
  getWeightHistory,
  type HistoryReading,
  type ParticlesReading,
} from "../../api/sensors";
import { getTools, type GarageTool } from "../../api/tools";

export const DASHBOARD_REFRESH_INTERVAL_MS = 2000;
export type ReadingStatus = "simulated" | "offline" | "live";

export function getReadingStatus(
  demoMode: boolean,
  error: string | null,
): ReadingStatus {
  if (demoMode) return "simulated";
  return error ? "offline" : "live";
}

export type DashboardData = {
  health: HealthStatus;
  temperature: number | null;
  particles: ParticlesReading | null;
  weight: number | null;
  temperatureHistory: readonly HistoryReading<number>[];
  particlesHistory: readonly HistoryReading<ParticlesReading>[];
  weightHistory: readonly HistoryReading<number>[];
  tools: readonly GarageTool[];
};

export async function loadDashboardData(signal: AbortSignal): Promise<DashboardData> {
  // Health still reports a connection failure, but a missing or slow sensor
  // endpoint must not prevent the other readings and history charts from loading.
  const [
    health,
    temperature,
    particles,
    weight,
    temperatureHistory,
    particlesHistory,
    weightHistory,
    tools,
  ] = await Promise.all([
    getHealth(signal),
    getTemperature(signal).catch(() => null),
    getParticles(signal).catch(() => null),
    getWeight(signal).catch(() => null),
    getTemperatureHistory(signal).catch((): HistoryReading<number>[] => []),
    getParticlesHistory(signal).catch((): HistoryReading<ParticlesReading>[] => []),
    getWeightHistory(signal).catch((): HistoryReading<number>[] => []),
    getTools(signal).catch((): GarageTool[] => []),
  ]);

  return {
    health,
    temperature,
    particles,
    weight,
    temperatureHistory,
    particlesHistory,
    weightHistory,
    tools,
  };
}
