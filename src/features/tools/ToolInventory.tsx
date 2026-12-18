import { Alert } from "react-native";

import type { GarageTool } from "../../api/tools";
import { ToolInventoryCard } from "./components/ToolInventoryCard";
import {
  toolNotifications,
  type ToolNotifications,
} from "./notifications/toolNotifications";
import { useToolAvailabilityNotifications } from "./notifications/useToolAvailabilityNotifications";

type ToolInventoryProps = {
  tools: readonly GarageTool[] | undefined;
  notificationsEnabled: boolean;
  active: boolean;
};

export function ToolInventory({
  tools,
  notificationsEnabled,
  active,
}: Readonly<ToolInventoryProps>) {
  if (notificationsEnabled && toolNotifications) {
    return (
      <ToolInventoryWithNotifications
        tools={tools}
        notifications={toolNotifications}
        active={active}
      />
    );
  }

  return <ToolInventoryCard tools={tools} />;
}

type ToolInventoryWithNotificationsProps = Pick<
  ToolInventoryProps,
  "tools" | "active"
> & { notifications: ToolNotifications };

function ToolInventoryWithNotifications({
  tools,
  notifications,
  active,
}: Readonly<ToolInventoryWithNotificationsProps>) {
  const { pendingTools, toggleToolWatch, watchedTools } =
    useToolAvailabilityNotifications(notifications, active);

  const handleToggleToolNotification = async (toolName: string) => {
    try {
      const result = await toggleToolWatch(toolName);

      if (result === "denied") {
        Alert.alert(
          "Notifications are off",
          "Allow notifications in your device settings to receive tool return alerts.",
        );
      }
    } catch (error) {
      Alert.alert(
        "Alert unavailable",
        error instanceof Error
          ? error.message
          : "Couldn’t update this alert. Please try again.",
      );
    }
  };

  return (
    <ToolInventoryCard
      tools={tools}
      alerts={{
        pendingTools,
        watchedTools,
        onToggle: handleToggleToolNotification,
      }}
    />
  );
}
