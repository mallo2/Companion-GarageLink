import React from "react";
import { ColorValue, StyleSheet, View } from "react-native";

import { colors, radii, spacing, typography } from "../theme/theme";
import { AppText } from "./AppText";

type TrendChartProps = {
  values: number[];
  height?: number;
  maxPoints?: number;
  showLabels?: boolean;
  accentColor?: ColorValue;
  latestColor?: ColorValue;
};

export function TrendChart({
  values,
  height = 112,
  maxPoints = 14,
  showLabels = true,
  accentColor = "rgba(129, 140, 248, 0.44)",
  latestColor = colors.cyan,
}: Readonly<TrendChartProps>) {
  const sample = values.slice(-maxPoints);
  const minimum = sample.length ? Math.min(...sample) : 0;
  const maximum = sample.length ? Math.max(...sample) : 0;
  const range = maximum - minimum || 1;

  return (
    <View>
      <View style={[styles.plot, { height }]}>
        <View style={[styles.guide, { top: "24%" }]} />
        <View style={[styles.guide, { top: "52%" }]} />
        <View style={[styles.guide, { top: "80%" }]} />
        <View style={[styles.bars, sample.length > 30 && styles.denseBars]}>
          {sample.map((value, index) => {
            const normalized = (value - minimum) / range;
            const barHeight = 18 + normalized * Math.max(20, height - 34);
            const latest = index === sample.length - 1;

            return (
              <View style={styles.barTrack} key={`${index}-${value}`}>
                <View
                  style={[
                    styles.bar,
                    { height: barHeight, backgroundColor: accentColor },
                    latest && { backgroundColor: latestColor },
                  ]}
                />
              </View>
            );
          })}
        </View>
      </View>
      {showLabels && sample.length ? (
        <View style={styles.labels}>
          <AppText style={styles.label}>{sample[0].toFixed(1)}°</AppText>
          <AppText style={styles.label}>RECENT TREND</AppText>
          <AppText style={styles.label}>
            {sample[sample.length - 1].toFixed(1)}°
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  plot: {
    position: "relative",
    justifyContent: "flex-end",
  },
  guide: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.055)",
  },
  bars: {
    height: "100%",
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.xs,
  },
  denseBars: {
    gap: 1,
  },
  barTrack: {
    flex: 1,
    height: "100%",
    justifyContent: "flex-end",
  },
  bar: {
    width: "100%",
    minWidth: 1,
    maxWidth: 20,
    alignSelf: "center",
    borderRadius: radii.round,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
  },
  label: {
    color: colors.textFaint,
    fontSize: typography.size.caption,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.8,
  },
});
