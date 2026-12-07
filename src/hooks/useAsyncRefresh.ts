import { useCallback, useEffect, useState } from "react";

export function useAsyncRefresh<T>(
  loader: () => Promise<T>,
  intervalMs?: number,
) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setData(await loader());
      setError(null);
    } catch {
      setError("Couldn’t reach the server.");
    }
  }, [loader]);

  useEffect(() => {
    void Promise.resolve().then(refresh);
    if (!intervalMs) return;

    const interval = setInterval(() => {
      void Promise.resolve().then(refresh);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [intervalMs, refresh]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  return { data, error, refreshing, onRefresh };
}
