import { Platform } from "react-native";
import Constants from "expo-constants";
import { requireOptionalNativeModule } from "expo-modules-core";

const TOOL_AVAILABILITY_CHANNEL = "tool-availability";
let handlerConfigured = false;

function createPushTokenError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (
    message.includes("Unable to get Firebase Messaging Instance") ||
    message.includes("FirebaseApp is not initialized")
  ) {
    return new Error(
      "Firebase is missing from this Android build. Add google-services.json, set android.googleServicesFile, then rebuild the development client.",
    );
  }

  return error instanceof Error
    ? error
    : new Error("Couldn’t create a push notification token.");
}

async function getNotificationsModule() {
  if (
    Platform.OS === "android" &&
    !requireOptionalNativeModule("ExpoPushTokenManager")
  ) {
    throw new Error(
      "Rebuild the development client to enable notifications.",
    );
  }

  const Notifications = await import("expo-notifications");

  if (Platform.OS === "android" && !handlerConfigured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    handlerConfigured = true;
  }

  return Notifications;
}

export type NotificationPermissionResult =
  | "granted"
  | "denied"
  | "unsupported";

async function configureNotificationChannel() {
  if (Platform.OS !== "android") return;
  const Notifications = await getNotificationsModule();

  await Notifications.setNotificationChannelAsync(TOOL_AVAILABILITY_CHANNEL, {
    name: "Tool availability",
    description: "Alerts when a tool you’re watching returns to the garage.",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 150, 250],
    lightColor: "#818CF8",
  });
}

export async function requestNotificationPermission(): Promise<NotificationPermissionResult> {
  if (Platform.OS !== "android") return "unsupported";

  await configureNotificationChannel();
  const Notifications = await getNotificationsModule();

  const currentPermissions = await Notifications.getPermissionsAsync();
  if (currentPermissions.granted) return "granted";

  const requestedPermissions = await Notifications.requestPermissionsAsync();
  return requestedPermissions.granted ? "granted" : "denied";
}

export async function getExpoPushToken(requestPermission: boolean) {
  if (Platform.OS !== "android") return null;

  await configureNotificationChannel();
  const Notifications = await getNotificationsModule();

  const permissions = requestPermission
    ? await requestNotificationPermission()
    : (await Notifications.getPermissionsAsync()).granted
      ? "granted"
      : "denied";

  if (permissions !== "granted") return null;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    throw new Error("The EAS project ID is missing.");
  }

  try {
    return (
      await Notifications.getExpoPushTokenAsync({
        projectId,
      })
    ).data;
  } catch (error) {
    throw createPushTokenError(error);
  }
}

export async function addToolNotificationReceivedListener(
  listener: (toolName: string) => void,
) {
  if (Platform.OS !== "android") return null;

  const Notifications = await getNotificationsModule();

  return Notifications.addNotificationReceivedListener((notification) => {
    const toolName = notification.request.content.data?.toolName;
    if (typeof toolName === "string") listener(toolName);
  });
}
