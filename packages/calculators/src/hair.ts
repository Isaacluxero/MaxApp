/**
 * Hair loss prediction based on Norwood scale and family history.
 *
 * Genetics: maternal grandfather is the strongest predictor (~60%),
 * followed by father (~40%). Having both affected significantly raises risk.
 * Norwood stages: 1 (full) → 7 (complete loss).
 */

export type NorwoodStage = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface HairTimeline {
  /** Predicted peak Norwood stage */
  predictedPeakStage: NorwoodStage;
  /** Risk level */
  riskLevel: "low" | "moderate" | "high" | "very_high";
  /** Estimated age when noticeable recession begins */
  onsetAgeyears: number | null;
  /** Estimated age when reaching peak stage */
  peakAgeYears: number | null;
  /** Human-readable summary */
  summary: string;
}

export function hairLossPrediction(
  maternalGrandfatherStage: NorwoodStage,
  fatherStage: NorwoodStage,
  currentAgeYears: number,
): HairTimeline {
  // Weighted genetic risk score (maternal grandfather = 60%, father = 40%)
  const weightedStage =
    maternalGrandfatherStage * 0.6 + fatherStage * 0.4;

  const predictedPeakStage = clampStage(Math.round(weightedStage));

  const riskLevel = getRiskLevel(predictedPeakStage);

  // Onset and peak age estimates based on stage severity
  const onsetAgeyears = getOnsetAge(predictedPeakStage, currentAgeYears);
  const peakAgeYears = getPeakAge(predictedPeakStage, onsetAgeyears);

  const summary = buildSummary(
    predictedPeakStage,
    riskLevel,
    onsetAgeyears,
    peakAgeYears,
    currentAgeYears,
  );

  return {
    predictedPeakStage,
    riskLevel,
    onsetAgeyears,
    peakAgeYears,
    summary,
  };
}

function clampStage(stage: number): NorwoodStage {
  return Math.min(7, Math.max(1, stage)) as NorwoodStage;
}

function getRiskLevel(stage: NorwoodStage): HairTimeline["riskLevel"] {
  if (stage <= 2) return "low";
  if (stage <= 3) return "moderate";
  if (stage <= 5) return "high";
  return "very_high";
}

function getOnsetAge(
  stage: NorwoodStage,
  currentAge: number,
): number | null {
  if (stage <= 1) return null;
  // Earlier onset correlates with more severe eventual loss
  const baseOnset = stage >= 6 ? 22 : stage >= 4 ? 26 : 30;
  // If current age already past onset, they may have already started
  return Math.max(currentAge, baseOnset);
}

function getPeakAge(
  stage: NorwoodStage,
  onsetAge: number | null,
): number | null {
  if (stage <= 1 || onsetAge === null) return null;
  // Progression typically takes 15–25 years
  return onsetAge + (stage - 1) * 4;
}

function buildSummary(
  stage: NorwoodStage,
  risk: HairTimeline["riskLevel"],
  onset: number | null,
  peak: number | null,
  currentAge: number,
): string {
  if (stage <= 1) {
    return "Low genetic risk for hair loss. You are likely to retain most of your hair.";
  }

  const onsetStr =
    onset !== null && onset > currentAge
      ? `noticeable recession likely around age ${onset}`
      : onset !== null
        ? "recession may have already begun"
        : "onset unknown";

  const peakStr =
    peak !== null ? `, reaching Norwood stage ${stage} around age ${peak}` : "";

  return `${risk.replace("_", " ")} risk (predicted Norwood ${stage}). ${onsetStr.charAt(0).toUpperCase() + onsetStr.slice(1)}${peakStr}. Family history is the strongest predictor.`;
}
