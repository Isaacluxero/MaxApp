import React from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GlassCard } from "../../src/components/GlassCard";
import { GlowButton } from "../../src/components/GlowButton";
import { colors } from "../../src/theme/colors";

const MEASUREMENT_TYPES = [
  { key: "wrist", label: "Wrist", icon: "◎" },
  { key: "ankle", label: "Ankle", icon: "◎" },
  { key: "arm", label: "Arm (flexed)", icon: "💪" },
  { key: "chest", label: "Chest", icon: "◻" },
  { key: "waist", label: "Waist", icon: "◻" },
  { key: "thigh", label: "Thigh", icon: "◻" },
  { key: "calf", label: "Calf", icon: "◻" },
  { key: "shoulder", label: "Shoulders", icon: "◻" },
];

export default function TrackerScreen(): React.JSX.Element {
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
        <Text style={styles.title}>Progress Tracker</Text>
        <Text style={styles.subtitle}>Log measurements to track your progress toward your potential</Text>

        <GlassCard style={styles.card}>
          <Text style={styles.sectionTitle}>Log Today's Measurements</Text>
          <View style={styles.grid}>
            {MEASUREMENT_TYPES.map((m) => (
              <Pressable key={m.key} style={styles.measureItem}>
                <Text style={styles.measureIcon}>{m.icon}</Text>
                <Text style={styles.measureLabel}>{m.label}</Text>
                <Text style={styles.measureAdd}>+ Add</Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        <GlassCard style={[styles.card, { marginBottom: 100 }]}>
          <Text style={styles.sectionTitle}>Recent History</Text>
          <Text style={styles.emptyState}>
            No measurements logged yet.{"\n"}Start tracking to see your progress.
          </Text>
          <GlowButton
            label="Log First Measurement"
            onPress={() => {}}
            style={{ marginTop: 12 }}
          />
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgBase },
  scroll: { padding: 20 },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.textPrimary,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  subtitle: { fontSize: 14, color: colors.textMuted, marginBottom: 20 },
  card: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 14,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  measureItem: {
    width: "47%",
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: "flex-start",
  },
  measureIcon: { fontSize: 20, marginBottom: 6 },
  measureLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  measureAdd: {
    fontSize: 12,
    color: colors.accent,
    marginTop: 4,
    fontWeight: "600",
  },
  emptyState: {
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 22,
    fontSize: 14,
  },
});
