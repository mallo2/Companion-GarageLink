import { isJsonObject, requestJson } from "./http";

export type GarageTool = {
  name: string;
  present: boolean | null;
};

const PRESENT_STATES = new Set(["present", "in", "available", "home", "detected"]);
const ABSENT_STATES = new Set(["absent", "out", "unavailable"]);

function parseToolPresence(value: unknown): boolean | null {
  if (typeof value !== "string") return null;
  const state = value.trim().toLowerCase();
  if (PRESENT_STATES.has(state)) return true;
  if (ABSENT_STATES.has(state)) return false;
  return null;
}

export async function getTools(signal?: AbortSignal): Promise<GarageTool[]> {
  const payload = await requestJson("/rfid", { signal });
  if (!Array.isArray(payload)) throw new Error("Invalid tool inventory.");

  const tools = new Map<string, GarageTool>();
  for (const entry of payload) {
    if (isJsonObject(entry) && typeof entry.tag === "string" && entry.tag) {
      tools.set(entry.tag, { name: entry.tag, present: parseToolPresence(entry.state) });
    }
  }
  return [...tools.values()];
}
