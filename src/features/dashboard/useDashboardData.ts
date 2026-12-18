import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { DASHBOARD_REFRESH_INTERVAL_MS, type DashboardData } from "./dashboardData";
import { startDashboardPolling, type DashboardPollingSession } from "./dashboardPolling";
import { createDemoData } from "./demoData";

type LiveReadings = {
  data: DashboardData | null;
  error: string | null;
};

export type DashboardDataState = {
  data: DashboardData | null;
  error: string | null;
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  demoMode: boolean;
  toggleDemoMode: () => void;
};

const EMPTY_LIVE_READINGS: LiveReadings = { data: null, error: null };

export function useDashboardData(active: boolean): DashboardDataState {
  const [live, setLive] = useState(EMPTY_LIVE_READINGS);
  const [manualRefresh, setManualRefresh] = useState<Promise<void> | null>(null);
  const [demo, setDemo] = useState<{ step: number; startedAt: number } | null>(null);
  const polling = useRef<DashboardPollingSession | null>(null);
  const demoMode = demo !== null;
  const demoData = useMemo(
    () => (demo === null ? null : createDemoData(demo.step, demo.startedAt)),
    [demo],
  );

  const advanceDemo = useCallback(() => {
    setDemo((current) => (current && { ...current, step: current.step + 1 }));
  }, []);

  useEffect(() => {
    if (!active) return;
    if (demoMode) {
      const timer = setInterval(advanceDemo, DASHBOARD_REFRESH_INTERVAL_MS);
      return () => clearInterval(timer);
    }

    const session = startDashboardPolling((data) => {
      setLive((previous) =>
        data === null
          ? { data: previous.data, error: "Couldn’t reach the server." }
          : { data, error: null },
      );
    });

    polling.current = session;
    return () => {
      polling.current = null;
      session.stop();
    };
  }, [active, advanceDemo, demoMode]);

  const onRefresh = useCallback(async () => {
    if (demoMode) {
      advanceDemo();
      return;
    }

    const request = polling.current?.refresh();
    if (!request) return;

    setManualRefresh(request);
    try {
      await request;
    } finally {
      setManualRefresh((current) => (current === request ? null : current));
    }
  }, [advanceDemo, demoMode]);

  const toggleDemoMode = useCallback(() => {
    const startedAt = Date.now();
    setDemo((current) => (current === null ? { step: 0, startedAt } : null));
    setLive(EMPTY_LIVE_READINGS);
    setManualRefresh(null);
  }, []);

  return {
    data: demoData ?? live.data,
    error: demoMode ? null : live.error,
    refreshing: active && !demoMode && manualRefresh !== null,
    onRefresh,
    demoMode,
    toggleDemoMode,
  };
}
