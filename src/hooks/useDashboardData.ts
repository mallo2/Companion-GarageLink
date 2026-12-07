import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { createDemoData, loadDashboardData } from "../service/dashboard";
import type { DashboardData } from "../service/dashboard";

const REFRESH_INTERVAL_MS = 2000;

export function useDashboardData() {
  const [liveData, setLiveData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [demoStep, setDemoStep] = useState<number | null>(null);
  const refreshLive = useRef<(() => Promise<void>) | null>(null);
  const demoMode = demoStep !== null;
  const demoData = useMemo(
    () => (demoStep === null ? null : createDemoData(demoStep)),
    [demoStep],
  );

  const advanceDemo = useCallback(() => {
    setDemoStep((step) => (step === null ? null : step + 1));
  }, []);

  useEffect(() => {
    if (demoMode) {
      const interval = setInterval(advanceDemo, REFRESH_INTERVAL_MS);
      return () => clearInterval(interval);
    }

    const controller = new AbortController();
    let pending: Promise<void> | null = null;

    async function load() {
      try {
        const data = await loadDashboardData(controller.signal);
        if (!controller.signal.aborted) {
          setLiveData(data);
          setError(null);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Couldn’t reach the server.");
        }
      } finally {
        pending = null;
        if (!controller.signal.aborted) setRefreshing(false);
      }
    }

    function refresh() {
      pending ??= load();
      return pending;
    }

    refreshLive.current = refresh;
    void refresh();
    const interval = setInterval(refresh, REFRESH_INTERVAL_MS);
    return () => {
      clearInterval(interval);
      controller.abort();
      refreshLive.current = null;
    };
  }, [advanceDemo, demoMode]);

  const onRefresh = useCallback(async () => {
    if (demoMode) {
      advanceDemo();
    } else if (refreshLive.current) {
      setRefreshing(true);
      await refreshLive.current();
    }
  }, [advanceDemo, demoMode]);

  const toggleDemoMode = useCallback(() => {
    setDemoStep((step) => (step === null ? 0 : null));
    setLiveData(null);
    setError(null);
    setRefreshing(false);
  }, []);

  return {
    data: demoData ?? liveData,
    error: demoMode ? null : error,
    refreshing,
    onRefresh,
    demoMode,
    toggleDemoMode,
  };
}
