import { isJsonObject, requestJson } from "./http";

export const PARTICLE_CHANNELS = ["ufp", "fp", "p"] as const;
export type ParticleChannel = (typeof PARTICLE_CHANNELS)[number];
export type ParticlesReading = Record<ParticleChannel, number>;

export type HistoryReading<T> = {
  value: T;
  time: string | null;
};

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseTemperature(payload: unknown): number | null {
  return isJsonObject(payload) && isFiniteNumber(payload.temperature)
    ? payload.temperature
    : null;
}

function parseParticles(payload: unknown): ParticlesReading | null {
  if (!isJsonObject(payload)) return null;
  const { ufp, fp, p } = payload;
  return isFiniteNumber(ufp) && isFiniteNumber(fp) && isFiniteNumber(p)
    ? { ufp, fp, p }
    : null;
}

function parseWeight(payload: unknown): number | null {
  return isJsonObject(payload) && isFiniteNumber(payload.weight)
    ? payload.weight
    : null;
}

function parseReadingTime(entry: unknown): string | null {
  const time =
    isJsonObject(entry) && typeof entry.time === "string" ? entry.time.trim() : "";
  return time.includes("T") && Number.isFinite(Date.parse(time)) ? time : null;
}

function parseHistory<T>(
  payload: unknown,
  key: string,
  parseReading: (value: unknown) => T | null,
): HistoryReading<T>[] {
  if (payload === null) return [];
  if (!isJsonObject(payload)) throw new Error("Invalid sensor history.");
  const entries = payload[key];
  if (entries == null) return [];
  if (!Array.isArray(entries)) throw new Error("Invalid sensor history.");
  const history: HistoryReading<T>[] = [];
  for (const entry of entries) {
    const value = parseReading(entry);
    if (value === null) continue;
    history.push({ value, time: parseReadingTime(entry) });
  }
  return history;
}

export async function getTemperature(
  signal?: AbortSignal,
): Promise<number | null> {
  const payload = await requestJson("/temperature", { signal, allowNotFound: true });
  return parseTemperature(payload);
}

export async function getTemperatureHistory(
  signal?: AbortSignal,
): Promise<HistoryReading<number>[]> {
  const payload = await requestJson("/temperature/history", {
    signal,
    allowNotFound: true,
  });
  return parseHistory(payload, "temperatureValues", parseTemperature);
}

export async function getParticles(
  signal?: AbortSignal,
): Promise<ParticlesReading | null> {
  const payload = await requestJson("/particle", { signal, allowNotFound: true });
  return parseParticles(payload);
}

export async function getParticlesHistory(
  signal?: AbortSignal,
): Promise<HistoryReading<ParticlesReading>[]> {
  const payload = await requestJson("/particle/history", {
    signal,
    allowNotFound: true,
  });
  return parseHistory(payload, "particleValues", parseParticles);
}

export async function getWeight(signal?: AbortSignal): Promise<number | null> {
  const payload = await requestJson("/weight", { signal, allowNotFound: true });
  return parseWeight(payload);
}

export async function getWeightHistory(
  signal?: AbortSignal,
): Promise<HistoryReading<number>[]> {
  const payload = await requestJson("/weight/history", {
    signal,
    allowNotFound: true,
  });
  return parseHistory(payload, "weightValues", parseWeight);
}
