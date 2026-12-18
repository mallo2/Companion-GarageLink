import { type ReactNode, useState } from "react";
import {
  ColorValue,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";

import type { HistoryReading } from "../../api/sensors";
import { AppIcon, type AppIconName } from "../../components/AppIcon";
import { AppText } from "../../components/AppText";
import { GlassCard } from "../../components/GlassCard";
import { colors, radii, spacing, typography } from "../../theme/theme";
import { ReadingInspector } from "./ReadingInspector";
import { TrendChart } from "./TrendChart";

export type SensorTrendProps = {
  title: string;
  icon: AppIconName;
  readings: readonly HistoryReading<number>[];
  chartLabel?: string;
  unit?: string;
  children?: ReactNode;
  color?: ColorValue;
  style?: StyleProp<ViewStyle>;
};

export function SensorTrend({
  title,
  icon,
  readings,
  chartLabel = title,
  unit,
  children,
  color = colors.cyan,
  style,
}: Readonly<SensorTrendProps>) {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const [selection, setSelection] = useState<{
    readings: readonly HistoryReading<number>[];
    index: number;
    chartLabel: string;
  } | null>(null);
  if (selection && selection.chartLabel !== chartLabel) {
    setSelection(null);
  }
  // Keep the inspected point and its neighbours together while fresh history arrives.
  const displayed = selection?.readings ?? readings;
  const selectReading = (index: number) => setSelection({ readings: displayed, index, chartLabel });

  return (
    <GlassCard
      variant="accent"
      elevated
      style={[styles.card, compact && styles.compactCard, style]}
    >
      <View style={styles.header}>
        <View style={styles.icon}>
          <AppIcon name={icon} color={color} size={19} />
        </View>
        <View>
          <AppText style={styles.eyebrow}>
            {displayed.length === 1 ? "1 READING" : `${displayed.length} READINGS`}
          </AppText>
          <AppText style={styles.title}>{title}</AppText>
        </View>
      </View>
      {children}
      <TrendChart
        readings={displayed}
        height={compact ? 148 : 184}
        color={color}
        unit={unit}
        label={chartLabel}
        selectedIndex={selection?.index}
        onSelect={selectReading}
      />
      {selection && (
        <ReadingInspector
          reading={displayed[selection.index]}
          index={selection.index}
          count={displayed.length}
          unit={unit}
          color={color}
          onSelect={selectReading}
          onClose={() => setSelection(null)}
        />
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.xxl,
    overflow: "hidden",
  },
  compactCard: {
    padding: spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.xl,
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
});
