import { Pressable, StyleSheet, View } from "react-native";

import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { colors, radii, spacing, typography } from "../../../theme/theme";

type DemoModeToggleProps = {
  enabled: boolean;
  onToggle: () => void;
};

export function DemoModeToggle({
  enabled,
  onToggle,
}: Readonly<DemoModeToggleProps>) {
  return (
    <Pressable
      accessibilityLabel="Demo mode"
      accessibilityRole="switch"
      accessibilityState={{ checked: enabled }}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.demoButton,
        enabled && styles.demoButtonActive,
        pressed && styles.demoButtonPressed,
      ]}
    >
      <View style={[styles.demoIcon, enabled && styles.demoIconActive]}>
        <AppIcon
          name="signal"
          color={enabled ? colors.warning : colors.textMuted}
          size={18}
        />
      </View>
      <View style={styles.demoContent}>
        <AppText style={styles.demoTitle}>
          {enabled ? "Demo mode is on" : "Demo mode"}
        </AppText>
        <AppText style={styles.demoText}>
          {enabled
            ? "Showing simulated readings and tools. Turn off demo mode to see live data."
            : "Try the dashboard offline with sample data."}
        </AppText>
      </View>
      <View style={[styles.demoSwitch, enabled && styles.demoSwitchActive]}>
        <View style={[styles.demoThumb, enabled && styles.demoThumbActive]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  demoButton: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  demoButtonActive: {
    backgroundColor: colors.warningSurface,
    borderColor: colors.warningBorder,
  },
  demoButtonPressed: {
    opacity: 0.75,
  },
  demoIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSoft,
    marginRight: spacing.md,
  },
  demoIconActive: {
    backgroundColor: colors.warningSurface,
  },
  demoContent: {
    flex: 1,
  },
  demoTitle: {
    color: colors.textSoft,
    fontSize: typography.size.small,
    fontWeight: typography.weight.bold,
  },
  demoText: {
    color: colors.textFaint,
    fontSize: 11,
    marginTop: 3,
  },
  demoSwitch: {
    width: 42,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surfaceHighlight,
    padding: 3,
    marginLeft: spacing.md,
  },
  demoSwitchActive: {
    backgroundColor: colors.warning,
  },
  demoThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.textMuted,
  },
  demoThumbActive: {
    backgroundColor: colors.canvas,
    transform: [{ translateX: 18 }],
  },
});
