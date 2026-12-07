export type HealthState = "OK" | "DOWN" | "UNKNOWN";

export type HealthStatus = {
  server: HealthState;
  arduino: HealthState;
};

export type TemperatureReading = {
  value: number;
};

export type TemperatureHistory = {
  values: number[];
};

export type ParticlesReading = {
  /** Alias historique du canal fp. */
  pm25: number;
  ufp: number;
  fp: number;
  p: number;
};

export type ParticlesHistory = {
  values: number[];
  readings: ParticlesReading[];
};

export type GarageTool = {
  name: string;
  present: boolean | null;
};

export type ToolsResponse = {
  tools: GarageTool[];
};

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

/* ------------------------------------------------------------------ */
/* Formats renvoyés par le backend Scala                               */
/* ------------------------------------------------------------------ */

type TemperatureValueDto = { temperature: number };
type TemperatureHistoryDto = { temperatureValues?: TemperatureValueDto[] };

type ParticleValueDto = { ufp: number; fp: number; p: number };
type ParticleHistoryDto = { particleValues?: ParticleValueDto[] };

type ToolStatusDto = { tag: string; state: string };

/* ------------------------------------------------------------------ */
/* Santé                                                               */
/* ------------------------------------------------------------------ */

function normalizeHealthState(value: unknown): HealthState {
  if (typeof value === "boolean") return value ? "OK" : "DOWN";
  if (typeof value !== "string") return "UNKNOWN";

  const state = value.trim().toUpperCase();

  if (["OK", "UP", "ONLINE", "CONNECTED", "HEALTHY"].includes(state)) {
    return "OK";
  }

  if (["DOWN", "KO", "OFFLINE", "DISCONNECTED", "ERROR"].includes(state)) {
    return "DOWN";
  }

  return "UNKNOWN";
}

function parseHealthPayload(payload: unknown): HealthStatus {
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const health = payload as Record<string, unknown>;

    return {
      server: normalizeHealthState(
          health.server ?? health.api ?? health.status ?? health.health,
      ),
      arduino: normalizeHealthState(
          health.arduino ?? health.device ?? health.microcontroller,
      ),
    };
  }

  if (typeof payload === "string") {
    const serverMatch = payload.match(/server\s*[:=]\s*([a-z]+)/i);
    const arduinoMatch = payload.match(/arduino\s*[:=]\s*([a-z]+)/i);

    if (serverMatch || arduinoMatch) {
      return {
        server: normalizeHealthState(serverMatch?.[1]),
        arduino: normalizeHealthState(arduinoMatch?.[1]),
      };
    }

    return {
      server: normalizeHealthState(payload),
      arduino: "UNKNOWN",
    };
  }

  return { server: "UNKNOWN", arduino: "UNKNOWN" };
}

/* ------------------------------------------------------------------ */
/* Helpers HTTP                                                        */
/* ------------------------------------------------------------------ */

function request(path: string, init?: RequestInit) {
  if (!API_URL) throw new Error("The GarageLink server address is missing.");
  return fetch(`${API_URL}${path}`, init);
}

function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`HTTP error ${response.status}`);
  }

  return response.json() as Promise<T>;
}

async function getJson<T>(path: string, signal?: AbortSignal) {
  return readJson<T>(await request(path, { signal }));
}

async function getLatestReading<T>(path: string, signal?: AbortSignal) {
  const response = await request(path, { signal });
  return response.status === 404 ? null : readJson<T>(response);
}

export async function getHealth(signal?: AbortSignal): Promise<HealthStatus> {
  const response = await request("/health", { signal });

  if (!response.ok) {
    throw new Error(`HTTP error ${response.status}`);
  }

  const body = await response.text();

  try {
    return parseHealthPayload(JSON.parse(body) as unknown);
  } catch {
    return parseHealthPayload(body);
  }
}

/* ------------------------------------------------------------------ */
/* Température  (GET /temperature, GET /temperature/history)           */
/* ------------------------------------------------------------------ */

export async function getTemperature(signal?: AbortSignal): Promise<TemperatureReading | null> {
  const dto = await getLatestReading<TemperatureValueDto>("/temperature", signal);
  return dto && { value: dto.temperature };
}

export async function getTemperatureHistory(signal?: AbortSignal): Promise<TemperatureHistory> {
  const dto = await getJson<TemperatureHistoryDto>("/temperature/history", signal);
  return { values: (dto.temperatureValues ?? []).map((reading) => reading.temperature) };
}

/* ------------------------------------------------------------------ */
/* Particules  (GET /particle, GET /particle/history)                  */
/* ------------------------------------------------------------------ */

function toParticlesReading(dto: ParticleValueDto): ParticlesReading {
  return { pm25: dto.fp, ufp: dto.ufp, fp: dto.fp, p: dto.p };
}

export async function getParticles(signal?: AbortSignal): Promise<ParticlesReading | null> {
  const dto = await getLatestReading<ParticleValueDto>("/particle", signal);
  return dto && toParticlesReading(dto);
}

export async function getParticlesHistory(signal?: AbortSignal): Promise<ParticlesHistory> {
  const dto = await getJson<ParticleHistoryDto>("/particle/history", signal);
  const readings = (dto.particleValues ?? []).map(toParticlesReading);
  return { values: readings.map((r) => r.pm25), readings };
}

/* ------------------------------------------------------------------ */
/* Outils RFID  (GET /rfid, GET /rfid/{tag})                           */
/* ------------------------------------------------------------------ */

const PRESENT_STATES = ["present", "in", "available", "home", "detected"];
const ABSENT_STATES = ["absent", "out", "unavailable"];

function toGarageTool(dto: ToolStatusDto): GarageTool {
  const state = dto.state.trim().toLowerCase();
  return {
    name: dto.tag,
    present: PRESENT_STATES.includes(state) ? true : ABSENT_STATES.includes(state) ? false : null,
  };
}

export async function getTools(signal?: AbortSignal): Promise<ToolsResponse> {
  const dtos = await getJson<ToolStatusDto[]>("/rfid", signal);
  return { tools: dtos.map(toGarageTool) };
}

export async function getTool(tag: string): Promise<GarageTool> {
  const dto = await getJson<ToolStatusDto>(`/rfid/${encodeURIComponent(tag)}`);
  return toGarageTool(dto);
}

/* ------------------------------------------------------------------ */
/* Notifications  (/notifications/tools)                               */
/* ------------------------------------------------------------------ */

type ToolNotificationSubscriptions = {
  tools?: string[];
};

async function pushApiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await request(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`The notification service returned HTTP ${response.status}.`);
  }

  return response.json() as Promise<T>;
}

export function getToolNotificationSubscriptions(
  expoPushToken: string,
  signal?: AbortSignal,
): Promise<ToolNotificationSubscriptions> {
  return getJson<ToolNotificationSubscriptions>(
    `/notifications/tools?token=${encodeURIComponent(expoPushToken)}`,
    signal,
  );
}

export function subscribeToToolNotification(
  expoPushToken: string,
  toolName: string,
  signal?: AbortSignal,
) {
  return pushApiRequest<{ subscribed: boolean }>("/notifications/tools", {
    method: "POST",
    signal,
    body: JSON.stringify({ expoPushToken, toolName }),
  });
}

export function unsubscribeFromToolNotification(
  expoPushToken: string,
  toolName: string,
  signal?: AbortSignal,
) {
  return pushApiRequest<{ subscribed: boolean }>("/notifications/tools", {
    method: "DELETE",
    signal,
    body: JSON.stringify({ expoPushToken, toolName }),
  });
}
