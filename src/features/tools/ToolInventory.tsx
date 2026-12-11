import { Alert, Pressable, StyleSheet, View } from "react-native";

import type { GarageTool } from "../../api/tools";
import { AppIcon } from "../../components/AppIcon";
import { AppText } from "../../components/AppText";
import { GlassCard } from "../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../theme/theme";
import { toolNotifications, type ToolNotifications } from "./notifications/toolNotifications";
import { useToolAvailabilityNotifications } from "./notifications/useToolAvailabilityNotifications";

type ToolRowProps = {
  tool: GarageTool;
  last: boolean;
  notificationEnabled: boolean;
  notificationPending: boolean;
  onToggleNotification?: (tag: string) => void;
};

function ToolRow({
  tool,
  last,
  notificationEnabled,
  notificationPending,
  onToggleNotification,
}: Readonly<ToolRowProps>) {
  const present = tool.present === true;
  const absent = tool.present === false;
  const statusColor = present
    ? colors.success
    : absent ? colors.danger : colors.textMuted;

  return (
    <View style={[styles.toolRow, last && styles.toolRowLast]}>
      <View style={styles.toolIdentity}>
        <View style={styles.toolIcon}>
          <AppIcon name="tools" color={colors.textMuted} size={17} />
        </View>
        <AppText
          numberOfLines={1}
          ellipsizeMode="tail"
          style={styles.toolName}
        >
          {tool.name}
        </AppText>
      </View>
      <View style={styles.toolActions}>
        <View style={styles.toolStatus}>
          <View style={[styles.toolDot, { backgroundColor: statusColor }]} />
          <AppText
            numberOfLines={1}
            style={[styles.toolStatusText, { color: statusColor }]}
          >
            {present ? "Present" : absent ? "Absent" : "Unknown"}
          </AppText>
        </View>
        {absent && onToggleNotification ? (
          <Pressable
            accessibilityHint={
              notificationEnabled
                ? "Disables notifications for this tool’s return."
                : "Sends a notification when this tool returns to the garage."
            }
            accessibilityLabel={`Return alert for ${tool.name}`}
            accessibilityRole="switch"
            accessibilityState={{
              busy: notificationPending,
              checked: notificationEnabled,
              disabled: notificationPending,
            }}
            disabled={notificationPending}
            hitSlop={6}
            onPress={() => onToggleNotification(tool.name)}
            style={({ pressed }) => [
              styles.notificationButton,
              notificationEnabled && styles.notificationButtonActive,
              (pressed || notificationPending) &&
                styles.notificationButtonPressed,
            ]}
          >
            <AppIcon
              name="bell"
              color={
                notificationEnabled ? colors.primaryBright : colors.textMuted
              }
              size={18}
            />
            {notificationEnabled ? (
              <View style={styles.notificationActiveDot} />
            ) : null}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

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
      alerts={{ pendingTools, watchedTools, onToggle: handleToggleToolNotification }}
    />
  );
}

type ToolInventoryCardProps = {
  tools: readonly GarageTool[] | undefined;
  alerts?: {
    watchedTools: ReadonlySet<string>;
    pendingTools: ReadonlySet<string>;
    onToggle: (toolName: string) => void;
  };
};

function ToolInventoryCard({ tools, alerts }: Readonly<ToolInventoryCardProps>) {
  if (!tools) return null;

  const presentTools = tools.filter((tool) => tool.present === true).length;

  return (
    <GlassCard variant="strong" style={styles.toolsCard}>
      <View style={styles.toolsHeader}>
        <View style={styles.toolsHeading}>
          <View style={styles.toolsHeaderIcon}>
            <AppIcon name="tools" color={colors.primaryBright} size={21} />
          </View>
          <View style={styles.toolsHeadingText}>
            <AppText style={styles.cardLabel}>RFID INVENTORY</AppText>
            <AppText style={styles.toolsTitle}>Garage tools</AppText>
          </View>
        </View>
        <View style={styles.toolsCountPill}>
          <AppText numberOfLines={1} style={styles.toolsCountText}>
            {presentTools} of {tools.length} present
          </AppText>
        </View>
      </View>

      {tools.length ? (
        tools.map((tool, index) => (
          <ToolRow
            key={tool.name}
            tool={tool}
            last={index === tools.length - 1}
            notificationEnabled={alerts?.watchedTools.has(tool.name) ?? false}
            notificationPending={alerts?.pendingTools.has(tool.name) ?? false}
            onToggleNotification={alerts?.onToggle}
          />
        ))
      ) : (
        <AppText style={styles.toolsEmpty}>No tools registered yet.</AppText>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  cardLabel: {
    color: colors.textMuted,
    fontSize: typography.size.caption,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.label,
  },
  toolsCard: {
    padding: spacing.xxl,
    marginTop: spacing.lg,
  },
  toolsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  toolsHeading: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  toolsHeadingText: {
    flex: 1,
    minWidth: 0,
  },
  toolsHeaderIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySurface,
    marginRight: spacing.md,
  },
  toolsTitle: {
    color: colors.text,
    fontSize: typography.size.subtitle,
    fontWeight: typography.weight.bold,
    marginTop: spacing.xs,
  },
  toolsCountPill: {
    minHeight: 28,
    justifyContent: "center",
    flexShrink: 0,
    borderRadius: radii.round,
    backgroundColor: colors.successSurface,
    paddingHorizontal: spacing.md,
  },
  toolsCountText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: typography.weight.bold,
  },
  toolRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  toolRowLast: {
    borderBottomWidth: 0,
  },
  toolIdentity: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  toolIcon: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSoft,
    marginRight: spacing.md,
    flexShrink: 0,
  },
  toolName: {
    color: colors.textSoft,
    fontSize: typography.size.body,
    fontWeight: typography.weight.semibold,
    flex: 1,
    minWidth: 0,
  },
  toolStatus: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
  },
  toolActions: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    gap: spacing.sm,
    marginLeft: spacing.md,
  },
  toolDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  toolStatusText: {
    fontSize: 11,
    fontWeight: typography.weight.bold,
  },
  notificationButton: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSoft,
  },
  notificationButtonActive: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.primarySurface,
  },
  notificationButtonPressed: {
    opacity: 0.62,
  },
  notificationActiveDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  toolsEmpty: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    paddingVertical: spacing.xl,
  },
});
