import type { HealthState, HealthStatus } from "../../api/health";
import { colors } from "../../theme/theme";

export type HealthAppearance = {
  color: string;
  surface: string;
  border: string;
};

export const HEALTH_APPEARANCE: Record<HealthState, HealthAppearance> = {
  OK: {
    color: colors.success,
    surface: colors.successSurface,
    border: colors.successBorder,
  },
  DOWN: {
    color: colors.danger,
    surface: colors.dangerSurface,
    border: colors.dangerBorder,
  },
  UNKNOWN: {
    color: colors.textMuted,
    surface: colors.surfaceSoft,
    border: colors.borderStrong,
  },
};

export function getHealthAppearance(health: HealthStatus): HealthAppearance {
  const state = health.server === "DOWN" ? health.server : health.arduino;
  return HEALTH_APPEARANCE[state];
}
