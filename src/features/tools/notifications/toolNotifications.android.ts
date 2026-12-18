import { isRunningInExpoGo } from "expo";
import Constants from "expo-constants";

import type { ToolNotifications } from "./toolNotifications";

const TOOL_AVAILABILITY_CHANNEL = "tool-availability";

type NotificationsModule = typeof import("expo-notifications");

async function initializeNotifications(Notifications: NotificationsModule) {
  await Notifications.setNotificationChannelAsync(TOOL_AVAILABILITY_CHANNEL, {
    name: "Tool availability",
    description: "Alerts when a tool you’re watching returns to the garage.",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 150, 250],
    lightColor: "#818CF8",
  });
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  return Notifications;
}

function createPushTokenError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  if (
    message.includes("Unable to get Firebase Messaging Instance") ||
    message.includes("FirebaseApp is not initialized")
  ) {
    return new Error(
      "Firebase is missing from this Android build. Add google-services.json to the project root, then rebuild the development client.",
    );
  }
  return error instanceof Error
    ? error
    : new Error("Couldn’t create a push notification token.");
}

export function createAndroidToolNotifications(
  loadModule: () => Promise<NotificationsModule>,
): ToolNotifications {
  let initialization: Promise<NotificationsModule> | undefined;
  let permissionRequest:
    | ReturnType<NotificationsModule["requestPermissionsAsync"]>
    | undefined;
  let tokenRequest: Promise<string> | undefined;

  function loadNotifications() {
    initialization ??= loadModule()
      .then(initializeNotifications)
      .catch((error: unknown) => {
        initialization = undefined;
        throw error;
      });
    return initialization;
  }

  return {
    async getToken(requestPermission) {
      const Notifications = await loadNotifications();
      let permissions = await Notifications.getPermissionsAsync();

      if (!permissions.granted && requestPermission && permissions.canAskAgain) {
        permissionRequest ??= Notifications.requestPermissionsAsync().finally(() => {
          permissionRequest = undefined;
        });
        permissions = await permissionRequest;
      }
      if (!permissions.granted) return null;

      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
      if (typeof projectId !== "string" || !projectId) {
        throw new Error("The EAS project ID is missing.");
      }

      tokenRequest ??= Notifications.getExpoPushTokenAsync({ projectId })
        .then(({ data }) => data)
        .catch((error: unknown) => {
          throw createPushTokenError(error);
        })
        .finally(() => {
          tokenRequest = undefined;
        });
      return tokenRequest;
    },

    async addListener(onToolAvailable) {
      const Notifications = await loadNotifications();
      return Notifications.addNotificationReceivedListener((notification) => {
        const toolName = notification.request.content.data?.toolName;
        if (typeof toolName === "string") onToolAvailable(toolName);
      });
    },
  };
}

export const toolNotifications = isRunningInExpoGo()
  ? null
  : createAndroidToolNotifications(() => import("expo-notifications"));
