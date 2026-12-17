import { StyleSheet, View } from "react-native";

import { AppIcon } from "../../../components/AppIcon";
import { AppText } from "../../../components/AppText";
import { GlassCard } from "../../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../../theme/theme";

type DashboardConnectionProps = {
  error: string | null;
  loading: boolean;
};

export function DashboardConnection({
  error,
  loading,
}: Readonly<DashboardConnectionProps>) {
  if (error) {
    return (
      <GlassCard style={styles.errorCard}>
        <View style={styles.errorDot} />
        <View style={styles.errorContent}>
          <AppText style={styles.errorTitle}>Connection lost</AppText>
          <AppText style={styles.errorText}>
            {error} You can switch to demo mode.
          </AppText>
        </View>
      </GlassCard>
    );
  }

  if (!loading) return null;

  return (
    <GlassCard variant="strong" style={styles.loadingCard}>
      <View style={styles.loadingIcon}>
        <AppIcon name="signal" color={colors.primaryBright} size={22} />
      </View>
      <View>
        <AppText style={styles.loadingTitle}>Connecting to sensors</AppText>
        <AppText style={styles.loadingText}>
          Loading sensor readings and tool inventory…
        </AppText>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.dangerSurface,
    borderColor: colors.dangerBorder,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  errorDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.danger,
    marginRight: spacing.md,
  },
  errorContent: {
    flex: 1,
  },
  errorTitle: {
    color: colors.text,
    fontSize: typography.size.small,
    fontWeight: typography.weight.bold,
  },
  errorText: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  loadingCard: {
    minHeight: 120,
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.xxl,
  },
  loadingIcon: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySurface,
    marginRight: spacing.lg,
  },
  loadingTitle: {
    color: colors.text,
    fontSize: typography.size.body,
    fontWeight: typography.weight.bold,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    marginTop: spacing.xs,
  },
});
