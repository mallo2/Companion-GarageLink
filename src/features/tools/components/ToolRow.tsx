import { Pressable, StyleSheet, View } from "react-native";

import type { GarageTool } from "../../../api/tools";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { colors, radii, spacing, typography } from "../../../theme/theme";

type ToolStatus = {
  color: string;
  label: string;
  absent: boolean;
};

function getToolStatus(present: boolean | null): ToolStatus {
  if (present === true) {
    return { color: colors.success, label: "Present", absent: false };
  }
  if (present === false) {
    return { color: colors.danger, label: "Absent", absent: true };
  }
  return { color: colors.textMuted, label: "Unknown", absent: false };
}

type ToolRowProps = {
  tool: GarageTool;
  last: boolean;
  notificationEnabled: boolean;
  notificationPending: boolean;
  onToggleNotification?: (tag: string) => void;
};

export function ToolRow({
  tool,
  last,
  notificationEnabled,
  notificationPending,
  onToggleNotification,
}: Readonly<ToolRowProps>) {
  const status = getToolStatus(tool.present);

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
          <View style={[styles.toolDot, { backgroundColor: status.color }]} />
          <AppText
            numberOfLines={1}
            style={[styles.toolStatusText, { color: status.color }]}
          >
            {status.label}
          </AppText>
        </View>
        {status.absent && onToggleNotification ? (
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

const styles = StyleSheet.create({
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
});
