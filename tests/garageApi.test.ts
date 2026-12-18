const apiUrl = process.env.EXPO_PUBLIC_API_URL;
const fixtureUrl = "https://garage.example.invalid";
let fetchMock: jest.SpiedFunction<typeof fetch>;

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = `  ${fixtureUrl}/  `;
  jest.resetModules();
  fetchMock = jest.spyOn(globalThis, "fetch");
});

afterEach(() => {
  if (apiUrl === undefined) delete process.env.EXPO_PUBLIC_API_URL;
  else process.env.EXPO_PUBLIC_API_URL = apiUrl;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test("decodes both versions of the health response", async () => {
  fetchMock
    .mockResolvedValueOnce(new Response("server=up arduino=disconnected"))
    .mockResolvedValueOnce(Response.json({ status: "online", microcontroller: false }));
  const { getHealth } = jest.requireActual<typeof import("../src/api/health")>(
    "../src/api/health",
  );

  const expected = { server: "OK", arduino: "DOWN" };
  await expect(getHealth()).resolves.toEqual(expected);
  await expect(getHealth()).resolves.toEqual(expected);
  expect(fetchMock).toHaveBeenCalledWith(`${fixtureUrl}/health`, expect.any(Object));
});

test("treats missing readings as absent and drops malformed history entries", async () => {
  fetchMock
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ ufp: 1, fp: "7", p: 3 }))
    .mockResolvedValueOnce(Response.json({ weight: "3" }))
    .mockResolvedValueOnce(
      new Response('{"temperatureValues":[null,{"temperature":0},{"temperature":1e309}]}'),
    )
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(new Response(null, { status: 404 }));
  const {
    getTemperature,
    getParticles,
    getWeight,
    getTemperatureHistory,
    getParticlesHistory,
    getWeightHistory,
  } = jest.requireActual<typeof import("../src/api/sensors")>("../src/api/sensors");

  await expect(getTemperature()).resolves.toBeNull();
  await expect(getParticles()).resolves.toBeNull();
  await expect(getWeight()).resolves.toBeNull();
  await expect(getTemperatureHistory()).resolves.toEqual([{ value: 0, time: null }]);
  await expect(getParticlesHistory()).resolves.toEqual([]);
  await expect(getWeightHistory()).resolves.toEqual([]);
});

test("passes each complete sensor history to the dashboard in API order", async () => {
  const temperatures = Array.from({ length: 100 }, (_, i) => ({ temperature: i }));
  const particles = Array.from({ length: 103 }, (_, i) => ({ ufp: i, fp: i, p: i }));
  const weights = Array.from({ length: 42 }, (_, i) => ({ weight: i / 2 }));
  const responses: Record<string, unknown> = {
    "/temperature/history": { temperatureValues: temperatures },
    "/particle/history": { particleValues: particles },
    "/weight/history": { weightValues: weights },
    "/rfid": [],
  };
  fetchMock.mockImplementation(async (url) =>
    Response.json(responses[new URL(String(url)).pathname] ?? {}),
  );
  const { loadDashboardData } = jest.requireActual<typeof import("../src/features/dashboard/dashboardData")>(
    "../src/features/dashboard/dashboardData",
  );

  const data = await loadDashboardData(new AbortController().signal);
  expect(data.temperatureHistory).toEqual(
    temperatures.map(({ temperature }) => ({ value: temperature, time: null })),
  );
  expect(data.particlesHistory).toEqual(particles.map((value) => ({ value, time: null })));
  expect(data.weightHistory).toEqual(
    weights.map(({ weight }) => ({ value: weight, time: null })),
  );
});

test("loads the remaining readings and histories when one sensor endpoint fails at launch", async () => {
  const temperatures = [{ temperature: 21 }, { temperature: 22 }];
  const responses: Record<string, unknown> = {
    "/temperature/history": { temperatureValues: temperatures },
    "/weight/history": { weightValues: [{ weight: 1500 }] },
  };
  fetchMock.mockImplementation(async (url) => {
    const path = new URL(String(url)).pathname;
    if (path === "/particle/history") return new Response(null, { status: 500 });
    return Response.json(responses[path] ?? {});
  });
  const { loadDashboardData } = jest.requireActual<typeof import("../src/features/dashboard/dashboardData")>(
    "../src/features/dashboard/dashboardData",
  );

  const data = await loadDashboardData(new AbortController().signal);
  expect(data.temperatureHistory).toEqual(temperatures.map(({ temperature }) => ({
    value: temperature,
    time: null,
  })));
  expect(data.weightHistory).toEqual([{ value: 1500, time: null }]);
  expect(data.particlesHistory).toEqual([]);
});

test("keeps each sensor time paired with its value when history contains invalid or legacy entries", async () => {
  const time = "2026-12-11T14:09:07";
  const particles = { ufp: 2, fp: 1, p: 0 };
  fetchMock
    .mockResolvedValueOnce(Response.json({
      temperatureValues: [
        { temperature: null, time },
        { temperature: 21.25, time },
        { temperature: 0, time: "unknown" },
      ],
    }))
    .mockResolvedValueOnce(Response.json({
      particleValues: [{ ...particles }, { ...particles, time }],
    }))
    .mockResolvedValueOnce(Response.json({
      weightValues: [{ weight: 4.2, time }, { weight: "9", time }, { weight: 0, time }],
    }));
  const { getTemperatureHistory, getParticlesHistory, getWeightHistory } =
    jest.requireActual<typeof import("../src/api/sensors")>("../src/api/sensors");

  await expect(getTemperatureHistory()).resolves.toEqual([
    { value: 21.25, time }, { value: 0, time: null },
  ]);
  await expect(getParticlesHistory()).resolves.toEqual([
    { value: particles, time: null }, { value: particles, time },
  ]);
  await expect(getWeightHistory()).resolves.toEqual([
    { value: 4.2, time }, { value: 0, time },
  ]);
});

test("keeps one row per RFID tag and preserves an unknown tool state", async () => {
  fetchMock.mockResolvedValueOnce(Response.json([
    { tag: "hammer", state: " Detected " },
    { tag: "hammer", state: "out" },
    { tag: "wrench", state: null },
    { state: "present" },
  ]));
  const { getTools } = jest.requireActual<typeof import("../src/api/tools")>(
    "../src/api/tools",
  );

  await expect(getTools()).resolves.toEqual([
    { name: "hammer", present: false },
    { name: "wrench", present: null },
  ]);
});

test("uses the subscription write contract and rejects a malformed result", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json({ subscribed: true }))
    .mockResolvedValueOnce(Response.json({ subscribed: "false" }));
  const { setToolNotificationSubscription } = jest.requireActual<
    typeof import("../src/api/toolSubscriptions")
  >("../src/api/toolSubscriptions");
  const { signal } = new AbortController();

  await expect(setToolNotificationSubscription("fixture-token", "hammer", true, signal))
    .resolves.toBe(true);
  await expect(setToolNotificationSubscription("fixture-token", "hammer", false, signal))
    .rejects.toThrow("Invalid tool subscription response.");
  expect(fetchMock).toHaveBeenNthCalledWith(1, `${fixtureUrl}/notifications/tools`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expoPushToken: "fixture-token", toolName: "hammer" }),
    signal: expect.anything(),
  });
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    `${fixtureUrl}/notifications/tools`,
    expect.objectContaining({ method: "DELETE" }),
  );
});

test("times out a stalled response body and clears its timer", async () => {
  jest.useFakeTimers();
  fetchMock.mockImplementation(async (_input, init) => {
    const response = new Response();
    jest.spyOn(response, "text").mockImplementation(() =>
      new Promise((_, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
      }),
    );
    return response;
  });
  const { requestText } = jest.requireActual<typeof import("../src/api/http")>(
    "../src/api/http",
  );
  const result = expect(requestText("/health")).rejects.toThrow(
    "The GarageLink server took too long to respond.",
  );

  await jest.advanceTimersByTimeAsync(10_000);
  await result;
  expect(jest.getTimerCount()).toBe(0);
});
