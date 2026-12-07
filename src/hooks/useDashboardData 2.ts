import { useCallback, useEffect, useState } from "react";

import {
  GarageTool,
  HealthStatus,
  getHealth,
  getParticles,
  getParticlesHistory,
  getTemperature,
  getTemperatureHistory,
  getTools,
} from "../service/api";

export const HISTORY_STEP_SECONDS = 60;
export const HISTORY_MAX_POINTS = 60;

const REFRESH_INTERVAL_MS = 2000;

export type DashboardData = {
  health: HealthStatus;
  temperature: number;
  particles: number;
  temperatureHistory: number[];
  particlesHistory: number[];
  tools: GarageTool[];
};

function makeMockHistory(
  start: number,
  variation: number,
  minimum: number,
  maximum: number,
  count = HISTORY_MAX_POINTS,
) {
  const values: number[] = [];
  let current = start;

  for (let index = 0; index < count; index += 1) {
    current = Math.min(
      maximum,
      Math.max(minimum, current + (Math.random() - 0.5) * variation),
    );
    values.push(Number(current.toFixed(1)));
  }

  return values;
}

function createMockData(): DashboardData {
  return {
    health: { server: "OK", arduino: "OK" },
    temperature: 22.4,
    particles: 12,
    temperatureHistory: makeMockHistory(22, 0.6, 18, 28),
    particlesHistory: makeMockHistory(12, 6, 3, 60),
    tools: [
      { name: "Power screwdriver", present: false },
      { name: "Hammer", present: true },
      { name: "Screwdriver", present: true },
    ],
  };
}

function advanceMockData(current: DashboardData): DashboardData {
  const temperature = Number((20 + Math.random() * 5).toFixed(1));
  const particles = Math.round(5 + Math.random() * 40);

  return {
    ...current,
    temperature,
    particles,
    temperatureHistory: [...current.temperatureHistory, temperature].slice(
      -HISTORY_MAX_POINTS,
    ),
    particlesHistory: [...current.particlesHistory, particles].slice(
      -HISTORY_MAX_POINTS,
    ),
    tools: current.tools.map((tool) =>
      Math.random() < 0.2 ? { ...tool, present: !tool.present } : tool,
    ),
  };
}

async function loadDashboardData(): Promise<DashboardData> {
  const [health, temperature, particles, temperatureHistory, particlesHistory, tools] =
    await Promise.all([
      getHealth(),
      getTemperature(),
      getParticles(),
      getTemperatureHistory(),
      getParticlesHistory(),
      getTools(),
    ]);

  if (temperature === null || particles === null) {
    throw new Error("Sensor readings are unavailable.");
  }

  return {
    health,
    temperature: temperature.value,
    particles: particles.pm25,
    temperatureHistory: temperatureHistory.values,
    particlesHistory: particlesHistory.values,
    tools: tools.tools,
  };
}

export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    if (demoMode) {
      const interval = setInterval(() => {
        setData((current) => (current ? advanceMockData(current) : createMockData()));
      }, REFRESH_INTERVAL_MS);

      return () => clearInterval(interval);
    }

    let active = true;
    let requestInFlight = false;

    const refresh = async () => {
      if (requestInFlight) return;
      requestInFlight = true;

      try {
        const nextData = await loadDashboardData();
        if (active) {
          setData(nextData);
          setError(null);
        }
      } catch {
        if (active) setError("Couldn’t reach the server.");
      } finally {
        requestInFlight = false;
      }
    };

    void refresh();
    const interval = setInterval(() => void refresh(), REFRESH_INTERVAL_MS);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [demoMode]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    if (demoMode) {
      setData(createMockData());
      setError(null);
    } else {
      try {
        setData(await loadDashboardData());
        setError(null);
      } catch {
        setError("Couldn’t reach the server.");
      }
    }

    setRefreshing(false);
  }, [demoMode]);

  const toggleDemoMode = useCallback(() => {
    const enabled = !demoMode;
    setDemoMode(enabled);
    setError(null);
    setData(enabled ? createMockData() : null);
  }, [demoMode]);

  return {
    data,
    error,
    refreshing,
    onRefresh,
    demoMode,
    toggleDemoMode,
  };
}
