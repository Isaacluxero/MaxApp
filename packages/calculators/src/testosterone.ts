/**
 * Testosterone indicator based on the 2D:4D digit ratio.
 *
 * The ratio of index finger (2D) to ring finger (4D) length is determined
 * prenatally by testosterone exposure. Lower ratio = higher prenatal T.
 * Average male ratio: ~0.98. Average female ratio: ~1.00.
 *
 * This is an INDICATOR only — not a direct testosterone measurement.
 * Source: Manning et al. (1998), widely replicated in literature.
 */

export type TIndicatorLevel = "below_average" | "average" | "above_average";

export interface TIndicator {
  ratio: number;
  level: TIndicatorLevel;
  summary: string;
  /** Relative comparison to male average (0.98) */
  deviationFromAverage: number;
}

export function digitRatioIndicator(
  /** Index finger length in mm (measured from base crease to fingertip) */
  indexFingerMm: number,
  /** Ring finger length in mm */
  ringFingerMm: number,
): TIndicator {
  const ratio = round3(indexFingerMm / ringFingerMm);
  const maleAverage = 0.98;
  const deviationFromAverage = round3(ratio - maleAverage);

  let level: TIndicatorLevel;
  if (ratio < 0.96) level = "above_average";
  else if (ratio <= 1.0) level = "average";
  else level = "below_average";

  const summary = buildSummary(ratio, level, deviationFromAverage);

  return { ratio, level, summary, deviationFromAverage };
}

function buildSummary(
  ratio: number,
  level: TIndicatorLevel,
  deviation: number,
): string {
  const deviationStr =
    deviation < 0
      ? `${Math.abs(deviation).toFixed(3)} below`
      : `${deviation.toFixed(3)} above`;

  const descriptions: Record<TIndicatorLevel, string> = {
    above_average:
      "Lower ratio suggests higher prenatal testosterone exposure — associated with greater muscle-building potential and deeper voice.",
    average:
      "Ratio within normal male range. Typical prenatal testosterone exposure.",
    below_average:
      "Higher ratio suggests lower prenatal testosterone exposure relative to average males.",
  };

  return `2D:4D ratio: ${ratio} (${deviationStr} male average of 0.98). ${descriptions[level]}`;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}
