import { isJsonObject, requestJson } from "./http";

const SUBSCRIPTIONS_PATH = "/notifications/tools";

export async function getToolNotificationSubscriptions(
  expoPushToken: string,
  signal: AbortSignal,
): Promise<string[]> {
  const path = `${SUBSCRIPTIONS_PATH}?token=${encodeURIComponent(expoPushToken)}`;
  const payload = await requestJson(path, { signal });

  if (!isJsonObject(payload)) throw new Error("Invalid tool subscriptions.");
  if (payload.tools == null) return [];
  if (!Array.isArray(payload.tools)) throw new Error("Invalid tool subscriptions.");
  return payload.tools.filter((tool): tool is string => typeof tool === "string");
}

export async function setToolNotificationSubscription(
  expoPushToken: string,
  toolName: string,
  enabled: boolean,
  signal: AbortSignal,
): Promise<boolean> {
  const payload = await requestJson(SUBSCRIPTIONS_PATH, {
    method: enabled ? "POST" : "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expoPushToken, toolName }),
    signal,
  });

  if (!isJsonObject(payload) || typeof payload.subscribed !== "boolean") {
    throw new Error("Invalid tool subscription response.");
  }
  return payload.subscribed;
}
