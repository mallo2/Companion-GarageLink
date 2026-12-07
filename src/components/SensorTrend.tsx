import React from "react";
import {
  ColorValue,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";

import { colors, radii, spacing, typography } from "../theme/theme";
import { AppIcon, AppIconName } from "./AppIcon";
import { AppText } from "./AppText";
import { GlassCard } from "./GlassCard";
import { TrendChart } from "./TrendChart";

export type SensorTrendProps = {
  title: string;
  icon: AppIconName;
  values: readonly number[];
  unit?: string;
  children?: React.ReactNode;
  accentColor?: ColorValue;
  latestColor?: ColorValue;
  maxPoints?: number;
  labelCount?: number;
  style?: StyleProp<ViewStyle>;
};

export function SensorTrend({
  title,
  icon,
  values,
  unit,
  children,
  accentColor = "rgba(129, 140, 248, 0.44)",
  latestColor = colors.cyan,
  maxPoints = 60,
  labelCount = 5,
  style,
}: Readonly<SensorTrendProps>) {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const data = values.filter(Number.isFinite).slice(-Math.max(2, maxPoints));
  const markerCount = Math.max(2, Math.min(labelCount, data.length));
  const minimum = data.length ? Math.min(...data) : undefined;
  const maximum = data.length ? Math.max(...data) : undefined;

  const sampleNumbers = Array.from({ length: markerCount }, (_, index) =>
    1 + Math.round((index * (data.length - 1)) / (markerCount - 1)),
  );

  return (
    <GlassCard variant="accent" elevated style={[styles.card, style]}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <View style={styles.icon}>
            <AppIcon name={icon} color={latestColor} size={19} />
          </View>
          <View>
            <AppText style={styles.eyebrow}>TREND</AppText>
            <AppText style={styles.title}>{title}</AppText>
          </View>
        </View>
      </View>
      {children}

      {data.length < 2 ? (
        <View style={styles.emptyState}>
          <AppText style={styles.emptyTitle}>Waiting for readings</AppText>
          <AppText style={styles.emptyText}>
            The chart appears after two readings.
          </AppText>
        </View>
      ) : (
        <>
          <TrendChart
            values={data}
            height={compact ? 148 : 184}
            maxPoints={data.length}
            showLabels={false}
            accentColor={accentColor}
            latestColor={latestColor}
          />
          <View style={styles.axisLabels}>
            {sampleNumbers.map((number, index) => (
              <AppText
                key={number}
                style={[
                  styles.axisLabel,
                  index === sampleNumbers.length - 1 && styles.axisLabelLast,
                ]}
              >
                #{number}
              </AppText>
            ))}
          </View>
          <View style={styles.rangeRow}>
            <AppText style={styles.rangeLabel}>MIN</AppText>
            <AppText style={styles.rangeValue}>
              {minimum?.toFixed(1)}{unit && ` ${unit}`}
            </AppText>
            <View style={styles.rangeDivider} />
            <AppText style={styles.rangeLabel}>MAX</AppText>
            <AppText style={styles.rangeValue}>
              {maximum?.toFixed(1)}{unit && ` ${unit}`}
            </AppText>
          </View>
        </>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 300,
    padding: spacing.xxl,
    marginTop: spacing.lg,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.xxl,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSoft,
    marginRight: spacing.md,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: typography.size.caption,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.label,
  },
  title: {
    color: colors.text,
    fontSize: typography.size.heading,
    fontWeight: typography.weight.bold,
    marginTop: spacing.xs,
  },
  axisLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  axisLabel: {
    flex: 1,
    color: colors.textFaint,
    fontSize: 10,
    fontWeight: typography.weight.semibold,
  },
  axisLabelLast: {
    textAlign: "right",
  },
  rangeRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    marginTop: spacing.xl,
  },
  rangeLabel: {
    color: colors.textFaint,
    fontSize: 9,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.8,
  },
  rangeValue: {
    color: colors.textSoft,
    fontSize: 11,
    fontWeight: typography.weight.bold,
    marginLeft: spacing.xs,
  },
  rangeDivider: {
    width: 1,
    height: 12,
    backgroundColor: colors.borderStrong,
    marginHorizontal: spacing.md,
  },
  emptyState: {
    flex: 1,
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    color: colors.textSoft,
    fontSize: typography.size.body,
    fontWeight: typography.weight.bold,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    textAlign: "center",
    marginTop: spacing.sm,
  },
});
