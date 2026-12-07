import {
  getHealth,
  getParticles,
  getParticlesHistory,
  getTemperature,
  getTemperatureHistory,
  getTools,
} from "./api";
import type { GarageTool, HealthStatus, ParticlesReading } from "./api";

export const HISTORY_MAX_POINTS = 60;

export type DashboardData = {
  health: HealthStatus;
  temperature: number | null;
  particles: ParticlesReading | null;
  temperatureHistory: number[];
  particlesHistory: ParticlesReading[];
  tools: GarageTool[];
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
    temperature: temperature?.value ?? null,
    particles,
    temperatureHistory: temperatureHistory.values.slice(-HISTORY_MAX_POINTS),
    particlesHistory: particlesHistory.readings.slice(-HISTORY_MAX_POINTS),
    tools: tools.tools,
  };
}

const DEMO_TAGS = ["hammer", "screwdriver", "wrench"];

function demoSample(index: number) {
  const activity = (1 + Math.sin(index / 6)) / 2;
  const fp = Math.round(5 + 10 * activity);
  return {
    temperature: Math.round((22 + 2 * Math.sin(index / 12)) * 10) / 10,
    particles: {
      ufp: Math.round(8 + 16 * activity),
      fp,
      pm25: fp,
      p: Math.round(2 + 6 * activity),
    },
  };
}

export function createDemoData(step: number): DashboardData {
  const history = Array.from({ length: HISTORY_MAX_POINTS }, (_, index) =>
    demoSample(step + index),
  );
  const latest = history[history.length - 1];
  const borrowedTool = Math.floor(step / 5) % DEMO_TAGS.length;

  return {
    health: { server: "OK", arduino: "OK" },
    ...latest,
    temperatureHistory: history.map((reading) => reading.temperature),
    particlesHistory: history.map((reading) => reading.particles),
    tools: DEMO_TAGS.map((tag, index) => ({
      name: tag,
      present: index !== borrowedTool,
    })),
  };
}
