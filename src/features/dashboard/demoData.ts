import { DASHBOARD_REFRESH_INTERVAL_MS, type DashboardData } from "./dashboardData";

const DEMO_TAGS = ["hammer", "screwdriver", "wrench"];
const DEMO_HISTORY_LENGTH = 100;

function demoSample(index: number) {
  const activity = (1 + Math.sin(index / 6)) / 2;
  return {
    temperature: Math.round((22 + 2 * Math.sin(index / 12)) * 10) / 10,
    particles: {
      ufp: Math.round(8 + 16 * activity),
      fp: Math.round(5 + 10 * activity),
      p: Math.round(2 + 6 * activity),
    },
    weight: Math.round(1500 + 300 * Math.sin(index / 9)),
  };
}

export function createDemoData(step: number, startedAt = Date.now()): DashboardData {
  const history = Array.from({ length: DEMO_HISTORY_LENGTH }, (_, index) => {
    const sampleIndex = step + index;
    const elapsed = (sampleIndex - DEMO_HISTORY_LENGTH + 1) * DASHBOARD_REFRESH_INTERVAL_MS;
    return { ...demoSample(sampleIndex), time: new Date(startedAt + elapsed).toISOString() };
  });
  const latest = history[history.length - 1];
  const borrowedTool = Math.floor(step / 5) % DEMO_TAGS.length;

  return {
    health: { server: "OK", arduino: "OK" },
    temperature: latest.temperature,
    particles: latest.particles,
    weight: latest.weight,
    temperatureHistory: history.map(({ temperature, time }) => ({ value: temperature, time })),
    particlesHistory: history.map(({ particles, time }) => ({ value: particles, time })),
    weightHistory: history.map(({ weight, time }) => ({ value: weight, time })),
    tools: DEMO_TAGS.map((tag, index) => ({
      name: tag,
      present: index !== borrowedTool,
    })),
  };
}
