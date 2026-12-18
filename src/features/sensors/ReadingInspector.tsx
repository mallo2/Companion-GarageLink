import { type ColorValue, Pressable, StyleSheet, View } from "react-native";

import type { HistoryReading } from "../../api/sensors";
import { AppText } from "../../components/AppText";
import { colors, radii, spacing, typography } from "../../theme/theme";
import { formatReading } from "./formatReading";

type ReadingInspectorProps = {
  reading: HistoryReading<number>;
  index: number;
  count: number;
  color: ColorValue;
  unit?: string;
  onSelect: (index: number) => void;
  onClose: () => void;
};

export function ReadingInspector({
  reading, index, count, color, unit, onSelect, onClose,
}: Readonly<ReadingInspectorProps>) {
  const position = `Reading ${index + 1} of ${count}`;
  const value = formatReading(reading.value, unit);
  const time = reading.time?.replace("T", " ").replace(/Z$/, " UTC") ?? "Time unavailable";

  return (
    <View style={styles.panel}>
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${position}. ${value}. ${time}`}
      >
        <AppText style={styles.position}>{position}</AppText>
        <AppText style={[styles.value, { color }]}>{value}</AppText>
        <AppText style={styles.time}>{time}</AppText>
      </View>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous reading"
          accessibilityState={{ disabled: index === 0 }}
          disabled={index === 0}
          onPress={() => onSelect(index - 1)}
          style={[styles.button, index === 0 && styles.disabled]}
        >
          <AppText style={styles.buttonText}>‹</AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next reading"
          accessibilityState={{ disabled: index === count - 1 }}
          disabled={index === count - 1}
          onPress={() => onSelect(index + 1)}
          style={[styles.button, index === count - 1 && styles.disabled]}
        >
          <AppText style={styles.buttonText}>›</AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close reading details"
          onPress={onClose}
          style={[styles.button, styles.done]}
        >
          <AppText style={styles.doneText}>Done</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderStrong,
  },
  position: {
    color: colors.textMuted,
    fontSize: typography.size.small,
  },
  value: {
    marginTop: spacing.xs,
    fontSize: typography.size.subtitle,
    fontWeight: typography.weight.bold,
    fontVariant: ["tabular-nums"],
  },
  time: {
    color: colors.textSoft,
    fontSize: typography.size.small,
    marginTop: spacing.xs,
  },
  controls: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  button: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceHighlight,
  },
  buttonText: {
    color: colors.text,
    fontSize: typography.size.heading,
  },
  disabled: { opacity: 0.38 },
  done: { marginLeft: "auto", paddingHorizontal: spacing.md },
  doneText: {
    color: colors.textSoft,
    fontSize: typography.size.small,
    fontWeight: typography.weight.bold,
  },
});
