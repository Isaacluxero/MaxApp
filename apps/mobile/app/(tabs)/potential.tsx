import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  musclePotential,
  predictHeight,
  idealWeightRange,
  frameAnalysis,
  hairLossPrediction,
  beardPotential,
  athleticPotential,
} from "@maxapp/calculators";
import { GlassCard } from "../../src/components/GlassCard";
import { GlowButton } from "../../src/components/GlowButton";
import { MetricBar } from "../../src/components/MetricSlider";
import { colors } from "../../src/theme/colors";

const inputSchema = z.object({
  wristCm: z.string().min(1),
  ankleCm: z.string().min(1),
  heightCm: z.string().min(1),
  weightKg: z.string().min(1),
  ageYears: z.string().min(1),
  fatherHeightCm: z.string().optional(),
  motherHeightCm: z.string().optional(),
});

type FormValues = z.infer<typeof inputSchema>;

export default function PotentialScreen(): React.JSX.Element {
  const [results, setResults] = useState<Record<string, unknown> | null>(null);

  const { control, handleSubmit } = useForm<FormValues>({
    defaultValues: {
      wristCm: "",
      ankleCm: "",
      heightCm: "",
      weightKg: "",
      ageYears: "",
    },
  });

  const onSubmit = (data: FormValues): void => {
    const wrist = parseFloat(data.wristCm);
    const ankle = parseFloat(data.ankleCm);
    const height = parseFloat(data.heightCm);
    const weight = parseFloat(data.weightKg);
    const age = parseInt(data.ageYears, 10);

    const computed: Record<string, unknown> = {};

    computed["muscle"] = musclePotential(wrist, ankle, height);
    computed["weight"] = idealWeightRange(height, wrist);
    computed["frame"] = frameAnalysis(wrist, height);
    computed["athletic"] = athleticPotential(height, weight, age, wrist);

    if (data.fatherHeightCm && data.motherHeightCm) {
      computed["height"] = predictHeight(
        parseFloat(data.fatherHeightCm),
        parseFloat(data.motherHeightCm),
        age,
      );
    }

    setResults(computed);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientMid, colors.gradientAccent]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Calculate Potential</Text>
        <Text style={styles.subtitle}>
          Enter your measurements for personalised projections
        </Text>

        {/* Input form */}
        <GlassCard style={styles.card}>
          <Text style={styles.sectionTitle}>Body Measurements</Text>
          <Field label="Wrist circumference (cm)" name="wristCm" control={control} placeholder="e.g. 17.5" />
          <Field label="Ankle circumference (cm)" name="ankleCm" control={control} placeholder="e.g. 22.0" />
          <Field label="Height (cm)" name="heightCm" control={control} placeholder="e.g. 178" />
          <Field label="Weight (kg)" name="weightKg" control={control} placeholder="e.g. 75" />
          <Field label="Age (years)" name="ageYears" control={control} placeholder="e.g. 24" keyboardType="number-pad" />
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={styles.sectionTitle}>Family Height (optional)</Text>
          <Field label="Father's height (cm)" name="fatherHeightCm" control={control} placeholder="e.g. 183" />
          <Field label="Mother's height (cm)" name="motherHeightCm" control={control} placeholder="e.g. 165" />
        </GlassCard>

        <GlowButton label="Calculate My Potential" onPress={handleSubmit(onSubmit)} />

        {/* Results */}
        {results !== null && <Results data={results} />}
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({
  label,
  name,
  control,
  placeholder,
  keyboardType = "decimal-pad",
}: {
  label: string;
  name: keyof FormValues;
  control: ReturnType<typeof useForm<FormValues>>["control"];
  placeholder: string;
  keyboardType?: "decimal-pad" | "number-pad";
}): React.JSX.Element {
  return (
    <View style={fieldStyles.container}>
      <Text style={fieldStyles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value } }) => (
          <TextInput
            style={fieldStyles.input}
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor={colors.textMuted}
            keyboardType={keyboardType}
            keyboardAppearance="dark"
          />
        )}
      />
    </View>
  );
}

function Results({ data }: { data: Record<string, unknown> }): React.JSX.Element {
  const muscle = data["muscle"] as ReturnType<typeof musclePotential> | undefined;
  const weight = data["weight"] as ReturnType<typeof idealWeightRange> | undefined;
  const height = data["height"] as ReturnType<typeof predictHeight> | undefined;

  return (
    <View style={{ marginTop: 24 }}>
      <Text style={styles.title}>Your Results</Text>

      {height && (
        <GlassCard style={styles.card}>
          <Text style={styles.sectionTitle}>Predicted Height</Text>
          <Text style={resultStyles.big}>{height.midParentalFtIn}</Text>
          <Text style={resultStyles.sub}>
            {height.midParentalCm} cm · Range: {height.rangeCm[0]}–{height.rangeCm[1]} cm
          </Text>
        </GlassCard>
      )}

      {muscle && (
        <GlassCard style={styles.card}>
          <Text style={styles.sectionTitle}>Muscle Potential</Text>
          <MetricBar label="Arm" value={muscle.armCm} max={50} unit=" cm" />
          <MetricBar label="Chest" value={muscle.chestCm} max={145} unit=" cm" color={colors.accentLight} />
          <MetricBar label="Thigh" value={muscle.thighCm} max={80} unit=" cm" color={colors.success} />
          <MetricBar label="Calf" value={muscle.calfCm} max={55} unit=" cm" color={colors.warning} />
          <Text style={resultStyles.sub}>
            Max lean mass: {muscle.maxLeanMassKg} kg · Natural FFMI ceiling: {muscle.naturalFfmiCeiling}
          </Text>
        </GlassCard>
      )}

      {weight && (
        <GlassCard style={[styles.card, { marginBottom: 100 }]}>
          <Text style={styles.sectionTitle}>Ideal Weight</Text>
          <Text style={resultStyles.big}>
            {weight.adjustedRangeKg[0]}–{weight.adjustedRangeKg[1]} kg
          </Text>
          <Text style={resultStyles.sub}>
            Frame: {weight.frameSize} · Athletic target: {weight.athleticKg} kg
          </Text>
        </GlassCard>
      )}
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
});

const fieldStyles = StyleSheet.create({
  container: { marginBottom: 12 },
  label: { fontSize: 13, color: colors.textSecondary, marginBottom: 6 },
  input: {
    backgroundColor: colors.bgElevated,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
});

const resultStyles = StyleSheet.create({
  big: {
    fontSize: 36,
    fontWeight: "800",
    color: colors.textPrimary,
    marginBottom: 4,
  },
  sub: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 8,
  },
});
