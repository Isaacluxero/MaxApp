/**
 * Height prediction formulas for males.
 *
 * Mid-parental height: standard pediatric formula.
 * The ±8.5 cm (1 SD) range covers ~68% of population; ±17 cm covers ~95%.
 */

export interface HeightPrediction {
  /** Predicted mid-parental height in cm */
  midParentalCm: number;
  /** Typical range (±1 SD = ±8.5 cm) */
  rangeCm: [number, number];
  /** Predicted height in feet and inches */
  midParentalFtIn: string;
  /** Growth likely complete (growth plates close ~18–21) */
  growthComplete: boolean;
}

export function predictHeight(
  fatherHeightCm: number,
  motherHeightCm: number,
  currentAgeyears?: number,
): HeightPrediction {
  // Mid-parental formula for males: (father + mother + 13) / 2
  const midParentalCm = (fatherHeightCm + motherHeightCm + 13) / 2;
  const rangeCm: [number, number] = [midParentalCm - 8.5, midParentalCm + 8.5];
  const growthComplete = currentAgeyears !== undefined && currentAgeyears >= 19;

  return {
    midParentalCm: round1(midParentalCm),
    rangeCm: [round1(rangeCm[0]), round1(rangeCm[1])],
    midParentalFtIn: cmToFtIn(midParentalCm),
    growthComplete,
  };
}

function cmToFtIn(cm: number): string {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return `${feet}'${inches}"`;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
