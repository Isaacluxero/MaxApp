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
import { GlowButton } from "../../src/components/GlowButton";
import { colors } from "../../src/theme/colors";

export default function ProfileScreen(): React.JSX.Element {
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
        <Text style={styles.title}>Profile</Text>

        {/* Avatar placeholder */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>M</Text>
          </View>
          <Text style={styles.avatarName}>Your Account</Text>
          <Text style={styles.avatarEmail}>Tap to sign in</Text>
        </View>

        <GlassCard style={styles.card}>
          <Text style={styles.sectionTitle}>Personal Info</Text>
          <InfoRow label="Date of Birth" value="Not set" />
          <InfoRow label="Height" value="Not set" />
          <InfoRow label="Weight" value="Not set" />
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={styles.sectionTitle}>Family History</Text>
          <InfoRow label="Father's Height" value="Not set" />
          <InfoRow label="Mother's Height" value="Not set" />
          <InfoRow label="Father's Hair Stage" value="Not set" />
          <InfoRow label="Maternal Grandfather Hair" value="Not set" />
        </GlassCard>

        <GlassCard style={[styles.card, { marginBottom: 100 }]}>
          <Text style={styles.sectionTitle}>Account</Text>
          <GlowButton label="Sign In / Create Account" onPress={() => {}} />
          <GlowButton
            label="About MaxApp"
            onPress={() => {}}
            variant="ghost"
            style={{ marginTop: 10 }}
          />
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgBase },
  scroll: { padding: 20 },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.textPrimary,
    marginBottom: 20,
    letterSpacing: -0.3,
  },
  avatarContainer: { alignItems: "center", marginBottom: 24 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  avatarInitial: { fontSize: 28, fontWeight: "800", color: "#fff" },
  avatarName: { fontSize: 18, fontWeight: "700", color: colors.textPrimary },
  avatarEmail: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  card: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 14,
  },
});

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
  },
  label: { fontSize: 14, color: colors.textSecondary },
  value: { fontSize: 14, color: colors.textMuted, fontWeight: "500" },
});
