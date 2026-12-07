import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";

import {
  getToolNotificationSubscriptions,
  subscribeToToolNotification,
  unsubscribeFromToolNotification,
} from "../service/api";
import {
  addToolNotificationReceivedListener,
  getExpoPushToken,
} from "../service/notifications";
import type { NotificationPermissionResult } from "../service/notifications";

export function useToolAvailabilityNotifications(enabled: boolean) {
  const session = useRef<AbortController | null>(null);
  const [watchedTools, setWatchedTools] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [pendingTools, setPendingTools] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  useEffect(() => {
    if (!enabled || Platform.OS !== "android") return;

    const controller = new AbortController();
    const { signal } = controller;
    session.current = controller;
    let notificationSubscription: { remove: () => void } | null = null;

    const restoreSubscriptions = async () => {
      try {
        const token = await getExpoPushToken(false);
        if (signal.aborted || !token) return;

        const subscriptions = await getToolNotificationSubscriptions(token, signal);
        if (!signal.aborted) setWatchedTools(new Set(subscriptions.tools));
      } catch {
        // Le serveur peut être momentanément indisponible au démarrage.
      }
    };

    void restoreSubscriptions();

    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextState) => {
        if (nextState === "active") void restoreSubscriptions();
      },
    );

    void addToolNotificationReceivedListener((toolName) => {
      setWatchedTools((current) => {
        const next = new Set(current);
        next.delete(toolName);
        return next;
      });
    })
      .then((subscription) => {
        if (signal.aborted) subscription?.remove();
        else notificationSubscription = subscription;
      })
      .catch(() => undefined);

    return () => {
      session.current = null;
      controller.abort();
      appStateSubscription.remove();
      notificationSubscription?.remove();
    };
  }, [enabled]);

  const toggleToolWatch = useCallback(
    async (toolName: string): Promise<NotificationPermissionResult | undefined> => {
      if (Platform.OS !== "android") return "unsupported";
      const signal = session.current?.signal;
      if (!enabled || !signal) return;

      const watching = watchedTools.has(toolName);
      setPendingTools((current) => new Set(current).add(toolName));

      try {
        const token = await getExpoPushToken(!watching);
        if (signal.aborted) return;
        if (!token) return "denied";

        const { subscribed } = watching
          ? await unsubscribeFromToolNotification(token, toolName, signal)
          : await subscribeToToolNotification(token, toolName, signal);
        if (signal.aborted) return;
        setWatchedTools((current) => {
          const next = new Set(current);
          if (subscribed) next.add(toolName);
          else next.delete(toolName);
          return next;
        });
        return "granted";
      } catch (error) {
        if (!signal.aborted) throw error;
      } finally {
        setPendingTools((current) => {
          const next = new Set(current);
          next.delete(toolName);
          return next;
        });
      }
    },
    [enabled, watchedTools],
  );

  return { pendingTools, toggleToolWatch, watchedTools };
}
