import { useSyncExternalStore } from "react";
import { AppState } from "react-native";

function subscribe(onChange: () => void) {
  const subscription = AppState.addEventListener("change", onChange);
  return () => subscription?.remove();
}

function getSnapshot() {
  // iOS can report "inactive" or "unknown" briefly while the app is launching,
  // so only a background state should pause the dashboard polling.
  return AppState.currentState !== "background";
}

function getServerSnapshot() {
  return true;
}

export function useAppIsActive(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
