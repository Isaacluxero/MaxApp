/**
 * Ideal weight range using four validated clinical formulas.
 * All assume male sex. Heights in cm, weights in kg.
 *
 * Frame size modifier from wrist circumference adjusts ±10%.
 */

export type FrameSize = "small" | "medium" | "large";

export interface WeightRange {
  /** Ideal body weight per formula (kg) */
  formulas: {
    hamwi: number;
    robinson: number;
    devine: number;
    miller: number;
  };
  /** Average across all four formulas (kg) */
  averageKg: number;
  /** Adjusted range for frame size [min, max] kg */
  adjustedRangeKg: [number, number];
  /** Athletic target weight (lean + 5 kg muscle buffer) kg */
  athleticKg: number;
  frameSize: FrameSize;
  /** Body fat % target bands */
  bodyFatTargets: {
    lean: string;
    athletic: string;
    average: string;
  };
}

export function idealWeightRange(
  heightCm: number,
  wristCm: number,
): WeightRange {
  const heightInches = heightCm / 2.54;
  const inchesOver5Ft = Math.max(0, heightInches - 60);

  // All formulas for males (base at 5'0", then per inch over)
  const hamwi = round1(48.0 + 2.7 * inchesOver5Ft);
  const robinson = round1(52.0 + 1.9 * inchesOver5Ft);
  const devine = round1(50.0 + 2.3 * inchesOver5Ft);
  const miller = round1(56.2 + 1.41 * inchesOver5Ft);

  const averageKg = round1((hamwi + robinson + devine + miller) / 4);

  const frameSize = getFrameSize(wristCm, heightCm);
  const modifier = frameSize === "small" ? -0.1 : frameSize === "large" ? 0.1 : 0;

  const adjustedRangeKg: [number, number] = [
    round1(averageKg * (1 + modifier - 0.05)),
    round1(averageKg * (1 + modifier + 0.05)),
  ];

  const athleticKg = round1(averageKg + 5);

  return {
    formulas: { hamwi, robinson, devine, miller },
    averageKg,
    adjustedRangeKg,
    athleticKg,
    frameSize,
    bodyFatTargets: {
      lean: "6–9%",
      athletic: "10–14%",
      average: "15–20%",
    },
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function getFrameSize(wristCm: number, heightCm: number): FrameSize {
  // Height-to-wrist ratio classification for males
  const ratio = heightCm / wristCm;
  if (ratio > 10.4) return "small";
  if (ratio >= 9.6) return "medium";
  return "large";
}
