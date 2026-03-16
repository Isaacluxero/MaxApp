import React from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GlassCard } from "../../src/components/GlassCard";
import { MetricBar } from "../../src/components/MetricSlider";
import { colors } from "../../src/theme/colors";

/**
 * Dashboard — shows a summary of computed potential results.
 */
export default function DashboardScreen(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientMid, colors.gradientAccent]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Your Potential</Text>
          <Text style={styles.subtitle}>Science-backed projections</Text>
        </View>

        {/* Quick stats */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>Muscle Maxes</Text>
          <Text style={styles.cardHint}>
            Based on wrist &amp; ankle measurements
          </Text>
          <MetricBar label="Arm (flexed)" value={38} max={50} unit=" cm" />
          <MetricBar label="Chest" value={112} max={145} unit=" cm" color={colors.accentLight} />
          <MetricBar label="Thigh" value={62} max={75} unit=" cm" color={colors.success} />
          <MetricBar label="Calf" value={42} max={52} unit=" cm" color={colors.warning} />
        </GlassCard>

        {/* Hair status */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>Hair Retention</Text>
          <View style={styles.riskRow}>
            <View style={[styles.riskBadge, { backgroundColor: colors.warning + "33" }]}>
              <Text style={[styles.riskText, { color: colors.warning }]}>
                Moderate Risk
              </Text>
            </View>
            <Text style={styles.riskDetail}>Norwood stage 3 projected by ~age 35</Text>
          </View>
        </GlassCard>

        {/* Frame analysis */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>Frame Analysis</Text>
          <View style={styles.statRow}>
            <Stat label="Frame Size" value="Large" />
            <Stat label="Structure Score" value="75/100" />
            <Stat label="S:W Ratio" value="1.52" />
          </View>
        </GlassCard>

        {/* Athletic */}
        <GlassCard style={[styles.card, { marginBottom: 100 }]}>
          <Text style={styles.cardTitle}>Athletic Potential</Text>
          <MetricBar
            label="VO₂ Max (trained ceiling)"
            value={59}
            max={80}
            unit=" mL/kg/min"
            color={colors.success}
          />
          <Text style={styles.cardHint}>Peak athletic window: ages 24–30</Text>
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgBase },
  scroll: { padding: 20 },
  header: { marginBottom: 24 },
  greeting: {
    fontSize: 32,
    fontWeight: "800",
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: 4 },
  card: { marginBottom: 16 },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 4,
  },
  cardHint: { fontSize: 13, color: colors.textMuted, marginBottom: 16 },
  riskRow: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" },
  riskBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  riskText: { fontSize: 13, fontWeight: "600" },
  riskDetail: { fontSize: 13, color: colors.textSecondary, flex: 1 },
  statRow: { flexDirection: "row", justifyContent: "space-between" },
  stat: { alignItems: "center" },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.textPrimary,
  },
  statLabel: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
});
