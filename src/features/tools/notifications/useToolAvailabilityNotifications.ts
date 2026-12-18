import { useCallback, useEffect, useRef, useState } from "react";

import type { ToolNotifications } from "./toolNotifications";
import {
  EMPTY_TOOL_WATCH_STATE,
  startToolWatchSession,
  type ToolWatchSession,
} from "./toolWatchSession";

export function useToolAvailabilityNotifications(
  notifications: ToolNotifications,
  active: boolean,
) {
  const [state, setState] = useState(EMPTY_TOOL_WATCH_STATE);
  const session = useRef<ToolWatchSession | null>(null);

  useEffect(() => {
    const watchSession = startToolWatchSession(notifications, setState);
    session.current = watchSession;

    return () => {
      session.current = null;
      watchSession.stop();
    };
  }, [notifications]);

  useEffect(() => {
    if (active) void session.current?.restore();
  }, [active, notifications]);

  const toggleToolWatch = useCallback(
    async (toolName: string) => session.current?.toggle(toolName),
    [],
  );

  return { ...state, toggleToolWatch };
}
