import {
  getToolNotificationSubscriptions,
  setToolNotificationSubscription,
} from "../../../api/toolSubscriptions";
import type { ToolNotifications } from "./toolNotifications";

export type ToolWatchState = {
  watchedTools: ReadonlySet<string>;
  pendingTools: ReadonlySet<string>;
};

export const EMPTY_TOOL_WATCH_STATE: ToolWatchState = {
  watchedTools: new Set(),
  pendingTools: new Set(),
};

export type ToolWatchSession = {
  restore: () => Promise<void>;
  toggle: (toolName: string) => Promise<"denied" | undefined>;
  stop: () => void;
};

export function startToolWatchSession(
  notifications: ToolNotifications,
  onChange: (state: ToolWatchState) => void,
): ToolWatchSession {
  const controller = new AbortController();
  const { signal } = controller;
  let watchedTools = new Set<string>();
  const pending = new Map<string, { notificationReceived: boolean }>();
  let changesDuringRestore: Set<string> | undefined;
  let subscription: { remove: () => void } | undefined;

  function publish() {
    onChange({ watchedTools, pendingTools: new Set(pending.keys()) });
  }

  function updateWatch(toolName: string, subscribed: boolean) {
    changesDuringRestore?.add(toolName);
    const next = new Set(watchedTools);
    if (subscribed) next.add(toolName);
    else next.delete(toolName);
    watchedTools = next;
  }

  async function restore() {
    if (signal.aborted || changesDuringRestore) return;
    const changedTools = new Set<string>();
    changesDuringRestore = changedTools;

    try {
      const token = await notifications.getToken(false);
      if (signal.aborted || !token) return;
      const savedTools = await getToolNotificationSubscriptions(token, signal);
      if (signal.aborted) return;

      const next = new Set(savedTools);
      // An older server snapshot must not overwrite changes made while it was loading.
      for (const toolName of changedTools) {
        if (watchedTools.has(toolName)) next.add(toolName);
        else next.delete(toolName);
      }
      watchedTools = next;
      publish();
    } catch {
      // Restoring is best effort. Keep the last known subscriptions and retry on focus.
    } finally {
      changesDuringRestore = undefined;
    }
  }

  async function toggle(toolName: string): Promise<"denied" | undefined> {
    if (signal.aborted || pending.has(toolName)) return;

    const enabling = !watchedTools.has(toolName);
    const operation = { notificationReceived: false };
    pending.set(toolName, operation);
    publish();

    try {
      const token = await notifications.getToken(enabling);
      if (signal.aborted) return;
      if (!token) return "denied";

      const subscribed = await setToolNotificationSubscription(
        token,
        toolName,
        enabling,
        signal,
      );
      if (!signal.aborted && !operation.notificationReceived) {
        updateWatch(toolName, subscribed);
      }
    } catch (error) {
      if (!signal.aborted) throw error;
    } finally {
      pending.delete(toolName);
      if (!signal.aborted) publish();
    }
  }

  void notifications
    .addListener((toolName) => {
      if (signal.aborted) return;
      const operation = pending.get(toolName);
      if (operation) operation.notificationReceived = true;
      updateWatch(toolName, false);
      publish();
    })
    .then((listener) => {
      if (signal.aborted) listener.remove();
      else subscription = listener;
    })
    .catch(() => undefined);

  return {
    restore,
    toggle,
    stop() {
      controller.abort();
      subscription?.remove();
    },
  };
}
