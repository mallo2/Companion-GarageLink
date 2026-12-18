import { StyleSheet, View } from "react-native";

import type { GarageTool } from "../../../api/tools";
import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { GlassCard } from "../../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../../theme/theme";
import { ToolRow } from "./ToolRow";

type ToolInventoryAlerts = {
  watchedTools: ReadonlySet<string>;
  pendingTools: ReadonlySet<string>;
  onToggle: (toolName: string) => void;
};

type ToolInventoryCardProps = {
  tools: readonly GarageTool[] | undefined;
  alerts?: ToolInventoryAlerts;
};

export function ToolInventoryCard({
  tools,
  alerts,
}: Readonly<ToolInventoryCardProps>) {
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
  toolsEmpty: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    paddingVertical: spacing.xl,
  },
});
