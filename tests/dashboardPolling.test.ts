import {
  DASHBOARD_REFRESH_INTERVAL_MS,
  loadDashboardData,
} from "../src/features/dashboard/dashboardData";
import type { DashboardData } from "../src/features/dashboard/dashboardData";
import { startDashboardPolling } from "../src/features/dashboard/dashboardPolling";
import { createDemoData } from "../src/features/dashboard/demoData";
import { deferred } from "./deferred";

jest.mock("../src/features/dashboard/dashboardData", () => ({
  ...jest.requireActual("../src/features/dashboard/dashboardData"),
  loadDashboardData: jest.fn(),
}));

const load = jest.mocked(loadDashboardData);

beforeEach(() => {
  jest.useFakeTimers();
  load.mockReset();
});

afterEach(() => {
  jest.useRealTimers();
});

test("keeps the time of overlapping demo samples when the history advances", () => {
  const start = Date.UTC(2026, 11, 11, 10);
  const first = createDemoData(0, start);
  const next = createDemoData(1, start);

  expect(next.temperatureHistory.slice(0, -1)).toEqual(first.temperatureHistory.slice(1));
  expect(next.particlesHistory.slice(0, -1)).toEqual(first.particlesHistory.slice(1));
  expect(next.weightHistory.slice(0, -1)).toEqual(first.weightHistory.slice(1));
  expect(next.temperatureHistory.at(-1)?.time).toBe(
    new Date(start + DASHBOARD_REFRESH_INTERVAL_MS).toISOString(),
  );
});

test("shares the in-flight request and waits after it settles", async () => {
  const first = deferred<DashboardData>();
  const data = createDemoData(0);
  load.mockReturnValueOnce(first.promise).mockResolvedValue(data);
  const onResult = jest.fn();
  const polling = startDashboardPolling(onResult);

  const manualRefresh = polling.refresh();
  expect(polling.refresh()).toBe(manualRefresh);
  await jest.advanceTimersByTimeAsync(DASHBOARD_REFRESH_INTERVAL_MS * 2);
  expect(load).toHaveBeenCalledTimes(1);

  first.resolve(data);
  await manualRefresh;
  expect(onResult).toHaveBeenCalledWith(data);
  await jest.advanceTimersByTimeAsync(DASHBOARD_REFRESH_INTERVAL_MS - 1);
  expect(load).toHaveBeenCalledTimes(1);
  await jest.advanceTimersByTimeAsync(1);
  expect(load).toHaveBeenCalledTimes(2);
  polling.stop();
});

test("cancels the failed batch and schedules a new read", async () => {
  const data = createDemoData(0);
  load.mockRejectedValueOnce(new Error("Unavailable")).mockResolvedValue(data);
  const onResult = jest.fn();
  const polling = startDashboardPolling(onResult);

  await polling.refresh();
  expect(load.mock.calls[0][0].aborted).toBe(true);
  expect(onResult).toHaveBeenLastCalledWith(null);
  await jest.advanceTimersByTimeAsync(DASHBOARD_REFRESH_INTERVAL_MS);
  expect(load.mock.calls[1][0].aborted).toBe(false);
  expect(onResult).toHaveBeenLastCalledWith(data);
  polling.stop();
});

test("stops scheduling and ignores a response received after cancellation", async () => {
  const first = deferred<DashboardData>();
  load.mockReturnValueOnce(first.promise);
  const onResult = jest.fn();
  const polling = startDashboardPolling(onResult);
  const pending = polling.refresh();
  polling.stop();

  expect(load.mock.calls[0][0].aborted).toBe(true);
  first.resolve(createDemoData(0));
  await pending;
  await polling.refresh();
  await jest.advanceTimersByTimeAsync(DASHBOARD_REFRESH_INTERVAL_MS * 2);
  expect(load).toHaveBeenCalledTimes(1);
  expect(onResult).not.toHaveBeenCalled();
});
