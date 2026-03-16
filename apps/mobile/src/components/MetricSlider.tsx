import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../theme/colors";

interface MetricBarProps {
  label: string;
  value: number;
  max: number;
  unit?: string;
  color?: string;
}

/**
 * Glassy progress bar for displaying potential metrics.
 */
export function MetricBar({
  label,
  value,
  max,
  unit = "",
  color = colors.accent,
}: MetricBarProps): React.JSX.Element {
  const pct = Math.min(1, value / max);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {value}
          {unit}
        </Text>
      </View>

      {/* Track */}
      <View style={styles.track}>
        {/* Fill */}
        <View
          style={[
            styles.fill,
            { width: `${pct * 100}%` as `${number}%`, backgroundColor: color },
          ]}
        />
        {/* Glow on fill end */}
        <View
          style={[
            styles.glowDot,
            { left: `${pct * 100}%` as `${number}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  value: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  track: {
    height: 6,
    backgroundColor: colors.bgElevated,
    borderRadius: 3,
    overflow: "visible",
    position: "relative",
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 3,
  },
  glowDot: {
    position: "absolute",
    top: -3,
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: -6,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
});
