import {
  DASHBOARD_REFRESH_INTERVAL_MS,
  loadDashboardData,
} from "./dashboardData";
import type { DashboardData } from "./dashboardData";

export type DashboardPollingSession = {
  refresh: () => Promise<void>;
  stop: () => void;
};

export function startDashboardPolling(
  onResult: (data: DashboardData | null) => void,
): DashboardPollingSession {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let request: AbortController | undefined;
  let pending: Promise<void> | undefined;

  async function load(controller: AbortController) {
    let data: DashboardData | null = null;
    try {
      data = await loadDashboardData(controller.signal);
    } catch {
      // A failed read may leave other reads in the same batch running.
      controller.abort();
    }
    if (!stopped) onResult(data);
  }

  function refresh() {
    if (stopped) return Promise.resolve();
    if (pending) return pending;

    clearTimeout(timer);
    const controller = new AbortController();
    request = controller;
    pending = load(controller).finally(() => {
      request = undefined;
      pending = undefined;
      if (!stopped) {
        timer = setTimeout(() => void refresh(), DASHBOARD_REFRESH_INTERVAL_MS);
      }
    });

    return pending;
  }

  void refresh();
  return {
    refresh,
    stop() {
      stopped = true;
      clearTimeout(timer);
      request?.abort();
    },
  };
}
