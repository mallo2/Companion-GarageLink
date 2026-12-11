import { type MouseEvent, useState } from "react";
import {
  type ColorValue,
  type GestureResponderEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import Svg, { Circle, Line, Path, Polygon, Polyline } from "react-native-svg";

import type { HistoryReading } from "../../api/sensors";
import { AppText } from "../../components/AppText";
import { colors, spacing, typography } from "../../theme/theme";
import { formatReading } from "./formatReading";

type TrendChartProps = {
  readings: readonly HistoryReading<number>[];
  height: number;
  color: ColorValue;
  unit?: string;
  label: string;
  selectedIndex?: number;
  onSelect: (index: number) => void;
};

const INSET = 8;
const TICK_LENGTH = 4;

export function TrendChart({
  readings,
  height,
  color,
  unit,
  label,
  selectedIndex,
  onSelect,
}: Readonly<TrendChartProps>) {
  const [width, setWidth] = useState(0);
  if (readings.length < 2) {
    return (
      <View style={styles.emptyState}>
        <AppText style={styles.emptyTitle}>Waiting for readings</AppText>
        <AppText style={styles.emptyText}>
          The chart appears after two readings.
        </AppText>
      </View>
    );
  }

  const values = readings.map(({ value }) => value);
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const flat = minimum === maximum;
  const endX = width - INSET;
  const lastIndex = values.length - 1;
  const svgHeight = height + TICK_LENGTH + 1;
  const guides = flat ? [height / 2] : [INSET, height / 2, height - INSET];

  const xForIndex = (index: number) => INSET + (index / lastIndex) * (endX - INSET);

  function selectFromPress(event: GestureResponderEvent) {
    let plotWidth = width;
    let x = event.nativeEvent?.locationX;
    if (Platform.OS === "web") {
      // Pressable on web forwards a DOM click, including keyboard activation.
      const click = event as unknown as MouseEvent<HTMLElement>;
      if (!click.detail) {
        onSelect(selectedIndex ?? lastIndex);
        return;
      }
      const bounds = click.currentTarget.getBoundingClientRect();
      plotWidth = bounds.width;
      x = click.clientX - bounds.left;
    }
    if (plotWidth <= 2 * INSET) return;
    if (!Number.isFinite(x)) {
      onSelect(selectedIndex ?? lastIndex);
      return;
    }
    const fraction = Math.max(0, Math.min(1, (x - INSET) / (plotWidth - 2 * INSET)));
    onSelect(Math.round(fraction * lastIndex));
  }

  function yForValue(value: number) {
    if (flat) return height / 2;
    const fraction = (maximum - value) / (maximum - minimum);
    return INSET + fraction * (height - 2 * INSET);
  }

  const points = values
    .map((value, index) => `${xForIndex(index)},${yForValue(value)}`)
    .join(" ");
  const latestY = yForValue(values[lastIndex]);
  const summary = [
    `${values.length} readings.`,
    `Oldest ${formatReading(values[0], unit)}. Latest ${formatReading(values[lastIndex], unit)}.`,
    `Minimum ${formatReading(minimum, unit)}. Maximum ${formatReading(maximum, unit)}.`,
  ].join(" ");

  return (
    <View style={styles.chart}>
      <View style={[styles.scale, { height }, flat && styles.flatScale]}>
        <AppText style={styles.label}>{formatReading(maximum, unit)}</AppText>
        {!flat && <AppText style={styles.label}>{formatReading(minimum, unit)}</AppText>}
      </View>
      <View
        style={styles.plotColumn}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        <View style={{ height: svgHeight }}>
          {width > 2 * INSET && (
            <Svg width="100%" height={svgHeight} viewBox={`0 0 ${width} ${svgHeight}`}>
              {guides.map((guideY) => (
                <Line
                  key={guideY}
                  x1={INSET}
                  x2={endX}
                  y1={guideY}
                  y2={guideY}
                  stroke={colors.borderStrong}
                  strokeDasharray="3 5"
                />
              ))}
              <Polygon
                points={`${INSET},${height} ${points} ${endX},${height}`}
                fill={color}
                fillOpacity={0.08}
              />
              <Polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <Circle
                cx={INSET}
                cy={yForValue(values[0])}
                r={2.5}
                fill={colors.canvasElevated}
                stroke={color}
                strokeWidth={1.5}
              />
              <Circle cx={endX} cy={latestY} r={7} fill={color} fillOpacity={0.2} />
              <Circle cx={endX} cy={latestY} r={3.5} fill={color} />
              <Path
                d={`M ${INSET} ${height + TICK_LENGTH} V ${height} H ${endX} v ${TICK_LENGTH}`}
                fill="none"
                stroke={colors.textFaint}
              />
              {selectedIndex !== undefined && (
                <>
                  <Line
                    x1={xForIndex(selectedIndex)}
                    x2={xForIndex(selectedIndex)}
                    y1={INSET}
                    y2={height}
                    stroke={colors.textSoft}
                    strokeDasharray="3 4"
                  />
                  <Circle
                    cx={xForIndex(selectedIndex)}
                    cy={yForValue(values[selectedIndex])}
                    r={5}
                    fill={color}
                    stroke={colors.text}
                    strokeWidth={2}
                  />
                </>
              )}
            </Svg>
          )}
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel={`Inspect ${label}. ${summary}`}
            accessibilityHint="Select a reading, then use Previous or Next to move through the chart."
            onPress={selectFromPress}
          />
        </View>
        <View style={styles.axisLabels}>
          <AppText style={styles.label}>Oldest</AppText>
          <AppText style={styles.label}>Latest</AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    flexDirection: "row",
    gap: spacing.xs,
    marginTop: "auto",
  },
  scale: {
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  flatScale: {
    justifyContent: "center",
  },
  plotColumn: {
    flex: 1,
    minWidth: 0,
  },
  axisLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: INSET,
    marginTop: spacing.xs,
  },
  label: {
    color: colors.textMuted,
    fontSize: typography.size.small,
    lineHeight: 2 * INSET,
    fontVariant: ["tabular-nums"],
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
