import { isJsonObject, requestText } from "./http";

export type HealthState = "OK" | "DOWN" | "UNKNOWN";

export type HealthStatus = {
  server: HealthState;
  arduino: HealthState;
};

const HEALTHY_STATES = new Set(["OK", "UP", "ONLINE", "CONNECTED", "HEALTHY"]);
const UNHEALTHY_STATES = new Set(["DOWN", "KO", "OFFLINE", "DISCONNECTED", "ERROR"]);

function normalizeHealthState(value: unknown): HealthState {
  if (typeof value === "boolean") return value ? "OK" : "DOWN";
  if (typeof value !== "string") return "UNKNOWN";

  const state = value.trim().toUpperCase();
  if (HEALTHY_STATES.has(state)) return "OK";
  if (UNHEALTHY_STATES.has(state)) return "DOWN";
  return "UNKNOWN";
}

function parseHealth(payload: unknown): HealthStatus {
  if (isJsonObject(payload)) {
    return {
      server: normalizeHealthState(
        payload.server ?? payload.api ?? payload.status ?? payload.health,
      ),
      arduino: normalizeHealthState(
        payload.arduino ?? payload.device ?? payload.microcontroller,
      ),
    };
  }

  if (typeof payload === "string") {
    const server = new RegExp(/server\s*[:=]\s*([a-z]+)/i).exec(payload);
    const arduino = new RegExp(/arduino\s*[:=]\s*([a-z]+)/i).exec(payload);

    if (server || arduino) {
      return {
        server: normalizeHealthState(server?.[1]),
        arduino: normalizeHealthState(arduino?.[1]),
      };
    }
    return { server: normalizeHealthState(payload), arduino: "UNKNOWN" };
  }

  return { server: "UNKNOWN", arduino: "UNKNOWN" };
}

export async function getHealth(signal?: AbortSignal): Promise<HealthStatus> {
  const body = await requestText("/health", { signal });
  let payload: unknown = body;

  if (body !== null) {
    try {
      payload = JSON.parse(body);
    } catch {
      // Older servers can return a plain-text health message.
    }
  }

  return parseHealth(payload);
}
