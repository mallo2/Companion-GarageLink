import type { PermissionStatus } from "expo";

import { deferred } from "./deferred";

jest.mock("expo", () => ({ isRunningInExpoGo: jest.fn() }));
jest.mock("expo-constants", () => ({
  expoConfig: { extra: { eas: { projectId: "fixture-project" } } },
}));
jest.mock("expo-notifications", () => ({
  AndroidImportance: { HIGH: 4 },
  setNotificationChannelAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getExpoPushTokenAsync: jest.fn(),
}));

beforeEach(() => {
  jest.resetModules();
});

const denied = {
  granted: false,
  canAskAgain: true,
  status: "denied" as PermissionStatus,
  expires: "never" as const,
};

test("keeps remote notifications disabled in Expo Go", () => {
  const Expo = jest.requireMock<typeof import("expo")>("expo");
  jest.mocked(Expo.isRunningInExpoGo).mockReturnValue(true);
  const { toolNotifications } = jest.requireActual<
    typeof import("../src/features/tools/notifications/toolNotifications.android")
  >("../src/features/tools/notifications/toolNotifications.android");
  const Notifications = jest.requireMock<typeof import("expo-notifications")>(
    "expo-notifications",
  );

  expect(toolNotifications).toBeNull();
  expect(Notifications.setNotificationChannelAsync).not.toHaveBeenCalled();
});

test("shares initialization and permission prompts across concurrent actions", async () => {
  const Notifications = jest.requireMock<typeof import("expo-notifications")>(
    "expo-notifications",
  );
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValue(denied);
  const permission = deferred<typeof denied>();
  jest.mocked(Notifications.requestPermissionsAsync).mockReturnValue(permission.promise);
  jest.mocked(Notifications.getExpoPushTokenAsync).mockResolvedValue({
    type: "expo",
    data: "fixture-token",
  });
  const { createAndroidToolNotifications } = jest.requireActual<
    typeof import("../src/features/tools/notifications/toolNotifications.android")
  >("../src/features/tools/notifications/toolNotifications.android");
  const loadModule = jest.fn().mockResolvedValue(Notifications);
  const toolNotifications = createAndroidToolNotifications(loadModule);

  await expect(toolNotifications.getToken(false)).resolves.toBeNull();
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();

  const first = toolNotifications.getToken(true);
  const second = toolNotifications.getToken(true);
  permission.resolve({ ...denied, granted: true, status: "granted" as PermissionStatus });

  await expect(Promise.all([first, second])).resolves.toEqual(["fixture-token", "fixture-token"]);
  expect(loadModule).toHaveBeenCalledTimes(1);
  expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledTimes(1);
  expect(Notifications.setNotificationHandler).toHaveBeenCalledTimes(1);
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalledTimes(1);
  expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalledWith({
    projectId: "fixture-project",
  });
});
