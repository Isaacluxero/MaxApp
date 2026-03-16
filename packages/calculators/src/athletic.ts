/**
 * Athletic potential estimator.
 *
 * VO2 max is the gold standard for aerobic capacity.
 * Natural ceiling declines ~1% per year after age 25.
 * Frame/height provide structural advantages for certain sports.
 */

export interface AthleticPotential {
  /** Estimated VO2 max range (mL/kg/min) for an untrained male of this age */
  vo2MaxBaselineRange: [number, number];
  /** Estimated VO2 max ceiling with dedicated endurance training */
  vo2MaxTrainedCeiling: number;
  /** Peak athletic age window */
  peakAgeWindow: [number, number];
  /** Sport suitability based on frame/height */
  sportSuitability: SportSuitability;
  summary: string;
}

export interface SportSuitability {
  strength: "low" | "moderate" | "high";
  endurance: "low" | "moderate" | "high";
  power: "low" | "moderate" | "high";
  flexibility: "low" | "moderate" | "high";
}

export function athleticPotential(
  heightCm: number,
  weightKg: number,
  currentAgeYears: number,
  wristCm: number,
): AthleticPotential {
  // VO2 max baseline for untrained males by age
  const baseVo2 = getBaseVo2(currentAgeYears);
  const vo2MaxBaselineRange: [number, number] = [
    round1(baseVo2 - 5),
    round1(baseVo2 + 5),
  ];

  // Trained ceiling: genetics can push ~40% above untrained baseline
  const vo2MaxTrainedCeiling = round1(baseVo2 * 1.4);

  // Peak athletic performance: most sports peak 24–30
  const peakAgeWindow: [number, number] = [24, 30];

  const sportSuitability = getSportSuitability(heightCm, weightKg, wristCm);

  const summary = buildSummary(
    vo2MaxBaselineRange,
    vo2MaxTrainedCeiling,
    currentAgeYears,
    peakAgeWindow,
  );

  return {
    vo2MaxBaselineRange,
    vo2MaxTrainedCeiling,
    peakAgeWindow,
    sportSuitability,
    summary,
  };
}

function getBaseVo2(age: number): number {
  // Average untrained male VO2 max by decade
  if (age < 20) return 48;
  if (age < 30) return 44;
  if (age < 40) return 41;
  if (age < 50) return 37;
  return 33;
}

function getSportSuitability(
  heightCm: number,
  weightKg: number,
  wristCm: number,
): SportSuitability {
  // Large frame (big wrists) = strength advantage
  const strengthLevel = wristCm >= 18 ? "high" : wristCm >= 16.5 ? "moderate" : "low";

  // Lower BMI / lighter frame = endurance advantage
  const bmi = weightKg / Math.pow(heightCm / 100, 2);
  const enduranceLevel = bmi < 22 ? "high" : bmi < 25 ? "moderate" : "low";

  // Power = combination of height + frame
  const powerLevel =
    heightCm >= 180 && wristCm >= 17.5 ? "high"
    : heightCm >= 173 ? "moderate"
    : "low";

  return {
    strength: strengthLevel,
    endurance: enduranceLevel,
    power: powerLevel,
    flexibility: "moderate", // not predictable from bone measurements alone
  };
}

function buildSummary(
  baseline: [number, number],
  ceiling: number,
  age: number,
  peak: [number, number],
): string {
  const ageNote =
    age < peak[0]
      ? `Your peak athletic years are ahead (${peak[0]}–${peak[1]}).`
      : age <= peak[1]
        ? "You are in your peak athletic years."
        : "Past peak age window — consistency matters more than ever.";

  return `Estimated VO2 max: ${baseline[0]}–${baseline[1]} mL/kg/min (untrained). With dedicated training, ceiling is ~${ceiling}. ${ageNote}`;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
