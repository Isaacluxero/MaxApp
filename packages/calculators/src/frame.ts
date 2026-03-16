/**
 * Frame and structural analysis.
 * Shoulder-to-waist ratio target: ~1.618 (golden ratio).
 * Wrist and ankle sizes reveal bone structure / joint density.
 */

import { getFrameSize, type FrameSize } from "./weight.js";

export interface FrameResult {
  frameSize: FrameSize;
  /** Wrist circumference classification */
  wristClassification: string;
  /** Target shoulder circumference for golden ratio aesthetics */
  goldenRatioShoulderCm: number;
  /** Aesthetic score based on structural proportions (0–100) */
  structureScore: number;
  /** Shoulder-to-waist ratio (requires waist input) */
  shoulderToWaistRatio?: number;
  summary: string;
}

export function frameAnalysis(
  wristCm: number,
  heightCm: number,
  waistCm?: number,
  shoulderCm?: number,
): FrameResult {
  const frameSize = getFrameSize(wristCm, heightCm);

  // Wrist classification (male)
  let wristClassification: string;
  if (wristCm < 16.5) wristClassification = "small (below average)";
  else if (wristCm <= 18.0) wristClassification = "medium (average)";
  else wristClassification = "large (above average)";

  // Golden ratio shoulder = waist × 1.618
  // If waist unknown, estimate from height
  const estimatedWaistCm = waistCm ?? heightCm * 0.44;
  const goldenRatioShoulderCm = round1(estimatedWaistCm * 1.618);

  // Aesthetic shoulder-to-waist ratio
  const shoulderToWaistRatio =
    shoulderCm !== undefined && waistCm !== undefined
      ? round1(shoulderCm / waistCm)
      : undefined;

  // Structure score: large frame + tall = higher ceiling
  const frameMod = frameSize === "large" ? 10 : frameSize === "small" ? -5 : 0;
  const heightMod = heightCm >= 183 ? 10 : heightCm >= 175 ? 5 : 0;
  const structureScore = Math.min(100, 60 + frameMod + heightMod);

  const summary = buildSummary(
    frameSize,
    wristClassification,
    goldenRatioShoulderCm,
    structureScore,
    shoulderToWaistRatio,
  );

  return {
    frameSize,
    wristClassification,
    goldenRatioShoulderCm,
    structureScore,
    shoulderToWaistRatio,
    summary,
  };
}

function buildSummary(
  frame: FrameSize,
  wrist: string,
  goldenShoulder: number,
  score: number,
  ratio?: number,
): string {
  const ratioStr =
    ratio !== undefined
      ? ` Current shoulder-to-waist ratio: ${ratio} (ideal ≥ 1.618).`
      : "";
  return `${frame.charAt(0).toUpperCase() + frame.slice(1)} frame with ${wrist} wrists. Structure score: ${score}/100. Target shoulder width for golden ratio aesthetics: ~${goldenShoulder} cm.${ratioStr}`;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
