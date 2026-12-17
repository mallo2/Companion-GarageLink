import { useSyncExternalStore } from "react";
import { AppState } from "react-native";

function subscribe(onChange: () => void) {
  const subscription = AppState.addEventListener("change", onChange);
  return () => subscription?.remove();
}

function getSnapshot() {
  const state = AppState.currentState;
  return state === null || state === "active";
}

function getServerSnapshot() {
  return true;
}

export function useAppIsActive(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
