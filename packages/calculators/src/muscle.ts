/**
 * Muscle potential calculator based on Casey Butt's bone-to-muscle research.
 * All measurements assume ~10% body fat at peak natural development.
 * Source: "Your Muscular Potential" by Casey Butt, Ph.D.
 */

export interface MuscleMaxes {
  /** Flexed arm circumference (cm) */
  armCm: number;
  /** Chest circumference at nipple line (cm) */
  chestCm: number;
  /** Flexed thigh circumference (cm) */
  thighCm: number;
  /** Flexed calf circumference (cm) */
  calfCm: number;
  /** Estimated shoulder circumference (cm) */
  shoulderCm: number;
  /** Max lean body mass potential in kg */
  maxLeanMassKg: number;
  /** Fat-free mass index ceiling for natural athletes (~25) */
  naturalFfmiCeiling: number;
  /** In imperial inches */
  imperial: {
    armIn: number;
    chestIn: number;
    thighIn: number;
    calfIn: number;
    shoulderIn: number;
  };
}

export function musclePotential(
  wristCm: number,
  ankleCm: number,
  heightCm: number,
): MuscleMaxes {
  const armCm = round1(wristCm * 1.75);
  const chestCm = round1(wristCm * 6.5);
  const thighCm = round1(ankleCm * 1.75);
  const calfCm = round1(ankleCm * 1.4);
  const shoulderCm = round1((wristCm + ankleCm) * 2.5);

  // Butt's formula for max lean body mass (kg) at ~10% BF
  // LBM = height(cm) * (wrist + ankle) / constant — simplified estimate
  const maxLeanMassKg = round1(
    (heightCm * (wristCm + ankleCm)) / 110,
  );

  // FFMI = lean mass (kg) / (height in meters)^2
  const heightM = heightCm / 100;
  const naturalFfmiCeiling = 25; // hard upper bound for natural athletes

  return {
    armCm,
    chestCm,
    thighCm,
    calfCm,
    shoulderCm,
    maxLeanMassKg,
    naturalFfmiCeiling,
    imperial: {
      armIn: cmToIn(armCm),
      chestIn: cmToIn(chestCm),
      thighIn: cmToIn(thighCm),
      calfIn: cmToIn(calfCm),
      shoulderIn: cmToIn(shoulderCm),
    },
  };
}

function cmToIn(cm: number): number {
  return round1(cm / 2.54);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
