import { StyleSheet, View } from "react-native";

import { AppText } from "../../../components/AppText";
import { colors, spacing, typography } from "../../../theme/theme";

type MetricProps = {
  label: string;
  value: string;
};

export function Metric({ label, value }: Readonly<MetricProps>) {
  return (
    <View style={styles.metric}>
      <AppText style={styles.metricLabel}>{label}</AppText>
      <AppText style={styles.metricValue}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    flex: 1,
  },
  metricLabel: {
    color: colors.textFaint,
    fontSize: 9,
    fontWeight: typography.weight.bold,
    letterSpacing: 1,
  },
  metricValue: {
    color: colors.textSoft,
    fontSize: typography.size.heading,
    fontWeight: typography.weight.bold,
    marginTop: spacing.sm,
  },
});
