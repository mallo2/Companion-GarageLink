const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 10_000;

type RequestOptions = RequestInit & {
  allowNotFound?: boolean;
};

export async function requestText(
  path: string,
  { allowNotFound = false, signal, ...init }: RequestOptions = {},
): Promise<string | null> {
  if (!API_URL) throw new Error("The GarageLink server address is missing.");

  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  else signal?.addEventListener("abort", abort);

  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: controller.signal,
    });

    if (allowNotFound && response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP error ${response.status}`);

    return await response.text();
  } catch (error) {
    if (timedOut && !signal?.aborted) {
      throw new Error("The GarageLink server took too long to respond.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}

export async function requestJson(
  path: string,
  options?: RequestOptions,
): Promise<unknown> {
  const body = await requestText(path, options);
  return body === null ? null : JSON.parse(body);
}

export function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
