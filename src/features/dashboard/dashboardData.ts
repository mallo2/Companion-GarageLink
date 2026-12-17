import { getHealth, type HealthStatus } from "../../api/health";
import {
  getParticles,
  getParticlesHistory,
  getTemperature,
  getTemperatureHistory,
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
  temperatureHistory: readonly HistoryReading<number>[];
  particlesHistory: readonly HistoryReading<ParticlesReading>[];
  tools: readonly GarageTool[];
};

export async function loadDashboardData(signal: AbortSignal): Promise<DashboardData> {
  const [health, temperature, particles, temperatureHistory, particlesHistory, tools] =
    await Promise.all([
      getHealth(signal),
      getTemperature(signal),
      getParticles(signal),
      getTemperatureHistory(signal),
      getParticlesHistory(signal),
      getTools(signal),
    ]);

  return {
    health,
    temperature,
    particles,
    temperatureHistory,
    particlesHistory,
    tools,
  };
}
