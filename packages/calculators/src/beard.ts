/**
 * Beard potential estimation.
 *
 * Most males reach full beard density by age 25–30.
 * Heavily genetic — paternal lineage is the primary predictor.
 * DHT sensitivity affects both beard growth AND hair loss (paradoxical).
 */

export type BeardDensity = "patchy" | "moderate" | "full" | "thick";

export interface BeardPotential {
  predictedDensity: BeardDensity;
  fullPotentialAge: number;
  currentDevelopmentPct: number;
  summary: string;
}

export function beardPotential(
  /** Father's beard density on scale 1–4 (1=patchy, 4=thick) */
  fatherDensityScore: 1 | 2 | 3 | 4,
  /** Maternal grandfather's beard density 1–4 */
  maternalGrandfatherDensityScore: 1 | 2 | 3 | 4,
  currentAgeYears: number,
): BeardPotential {
  const weightedScore =
    fatherDensityScore * 0.6 + maternalGrandfatherDensityScore * 0.4;
  const roundedScore = Math.round(weightedScore) as 1 | 2 | 3 | 4;

  const densityMap: Record<1 | 2 | 3 | 4, BeardDensity> = {
    1: "patchy",
    2: "moderate",
    3: "full",
    4: "thick",
  };

  const predictedDensity = densityMap[roundedScore];

  // Most men reach full beard density between 25–30
  const fullPotentialAge = roundedScore >= 3 ? 25 : 30;

  // Current development percentage based on age
  const currentDevelopmentPct = calcDevelopment(currentAgeYears, fullPotentialAge);

  const summary = buildSummary(
    predictedDensity,
    fullPotentialAge,
    currentDevelopmentPct,
    currentAgeYears,
  );

  return {
    predictedDensity,
    fullPotentialAge,
    currentDevelopmentPct,
    summary,
  };
}

function calcDevelopment(age: number, fullAge: number): number {
  if (age < 16) return 5;
  if (age >= fullAge) return 100;
  const progress = (age - 16) / (fullAge - 16);
  return Math.min(100, Math.round(progress * 100));
}

function buildSummary(
  density: BeardDensity,
  fullAge: number,
  pct: number,
  currentAge: number,
): string {
  const ageNote =
    currentAge < fullAge
      ? ` Expected to reach peak density around age ${fullAge} (currently ~${pct}% developed).`
      : " You should be near or at your full beard potential.";
  return `Predicted beard density: ${density}.${ageNote}`;
}
