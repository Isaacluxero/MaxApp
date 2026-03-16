import { describe, it, expect } from "vitest";
import { predictHeight } from "./height.js";
import { musclePotential } from "./muscle.js";
import { hairLossPrediction } from "./hair.js";
import { idealWeightRange, getFrameSize } from "./weight.js";
import { frameAnalysis } from "./frame.js";
import { beardPotential } from "./beard.js";
import { digitRatioIndicator } from "./testosterone.js";
import { athleticPotential } from "./athletic.js";

// ─── Height ──────────────────────────────────────────────────────────────────

describe("predictHeight", () => {
  it("calculates mid-parental height correctly", () => {
    // father=183cm, mother=165cm → (183+165+13)/2 = 180.5
    const result = predictHeight(183, 165);
    expect(result.midParentalCm).toBe(180.5);
  });

  it("produces range of ±8.5 cm", () => {
    const result = predictHeight(183, 165);
    expect(result.rangeCm[0]).toBe(172);
    expect(result.rangeCm[1]).toBe(189);
  });

  it("converts to feet and inches", () => {
    const result = predictHeight(183, 165);
    // 180.5 cm = ~5'11"
    expect(result.midParentalFtIn).toBe("5'11\"");
  });

  it("marks growth complete for age >= 19", () => {
    const adult = predictHeight(178, 163, 22);
    expect(adult.growthComplete).toBe(true);

    const teen = predictHeight(178, 163, 16);
    expect(teen.growthComplete).toBe(false);
  });
});

// ─── Muscle ──────────────────────────────────────────────────────────────────

describe("musclePotential", () => {
  it("calculates arm potential from wrist", () => {
    // wrist 17cm → arm = 17 * 1.75 = 29.75
    const result = musclePotential(17, 22, 178);
    expect(result.armCm).toBe(29.8);
  });

  it("calculates calf potential from ankle", () => {
    // ankle 22cm → calf = 22 * 1.4 = 30.8
    const result = musclePotential(17, 22, 178);
    expect(result.calfCm).toBe(30.8);
  });

  it("includes imperial conversions", () => {
    const result = musclePotential(17, 22, 178);
    expect(result.imperial.armIn).toBeGreaterThan(0);
    expect(result.imperial.chestIn).toBeGreaterThan(0);
  });

  it("sets natural FFMI ceiling to 25", () => {
    const result = musclePotential(17, 22, 178);
    expect(result.naturalFfmiCeiling).toBe(25);
  });
});

// ─── Hair ────────────────────────────────────────────────────────────────────

describe("hairLossPrediction", () => {
  it("returns low risk when both relatives have stage 1", () => {
    const result = hairLossPrediction(1, 1, 25);
    expect(result.riskLevel).toBe("low");
    expect(result.predictedPeakStage).toBe(1);
  });

  it("returns very_high risk when both relatives have stage 7", () => {
    const result = hairLossPrediction(7, 7, 25);
    expect(result.riskLevel).toBe("very_high");
    expect(result.predictedPeakStage).toBe(7);
  });

  it("weights maternal grandfather more than father", () => {
    // mgf=7 (0.6 weight), father=1 (0.4 weight) → 7*0.6 + 1*0.4 = 4.6 → stage 5
    const result = hairLossPrediction(7, 1, 25);
    expect(result.predictedPeakStage).toBe(5);
  });

  it("returns null onset for stage 1", () => {
    const result = hairLossPrediction(1, 1, 25);
    expect(result.onsetAgeyears).toBeNull();
  });
});

// ─── Weight ──────────────────────────────────────────────────────────────────

describe("idealWeightRange", () => {
  it("calculates formulas for 178cm male with medium frame", () => {
    const result = idealWeightRange(178, 17.5);
    // All formulas should be in reasonable range for 178cm male (~70–80 kg)
    expect(result.formulas.hamwi).toBeGreaterThan(65);
    expect(result.formulas.hamwi).toBeLessThan(90);
    expect(result.frameSize).toBe("medium");
  });

  it("classifies large frame with low height-to-wrist ratio", () => {
    // height=178, wrist=20 → ratio=8.9 → large frame
    const result = idealWeightRange(178, 20);
    expect(result.frameSize).toBe("large");
  });

  it("athletic weight is higher than average", () => {
    const result = idealWeightRange(178, 17.5);
    expect(result.athleticKg).toBeGreaterThan(result.averageKg);
  });
});

describe("getFrameSize", () => {
  it("returns small for high ratio", () => {
    // height=178, wrist=16 → ratio=11.1 → small
    expect(getFrameSize(16, 178)).toBe("small");
  });

  it("returns large for low ratio", () => {
    // height=178, wrist=19 → ratio=9.37 → large
    expect(getFrameSize(19, 178)).toBe("large");
  });
});

// ─── Frame ───────────────────────────────────────────────────────────────────

describe("frameAnalysis", () => {
  it("returns golden ratio shoulder target", () => {
    const result = frameAnalysis(17.5, 178, 80);
    // waist=80 → golden shoulder = 80*1.618 = 129.4
    expect(result.goldenRatioShoulderCm).toBe(129.4);
  });

  it("computes shoulder-to-waist ratio when both provided", () => {
    const result = frameAnalysis(17.5, 178, 80, 120);
    // 120/80 = 1.5
    expect(result.shoulderToWaistRatio).toBe(1.5);
  });

  it("omits shoulder-to-waist ratio when inputs not provided", () => {
    const result = frameAnalysis(17.5, 178);
    expect(result.shoulderToWaistRatio).toBeUndefined();
  });
});

// ─── Beard ───────────────────────────────────────────────────────────────────

describe("beardPotential", () => {
  it("predicts thick beard when both relatives score 4", () => {
    const result = beardPotential(4, 4, 20);
    expect(result.predictedDensity).toBe("thick");
  });

  it("predicts patchy beard when both relatives score 1", () => {
    const result = beardPotential(1, 1, 20);
    expect(result.predictedDensity).toBe("patchy");
  });

  it("shows 100% development for age past full potential age", () => {
    const result = beardPotential(3, 3, 30);
    expect(result.currentDevelopmentPct).toBe(100);
  });
});

// ─── Testosterone indicator ───────────────────────────────────────────────────

describe("digitRatioIndicator", () => {
  it("classifies low ratio as above_average T indicator", () => {
    // index=70mm, ring=75mm → ratio=0.933 → above_average
    const result = digitRatioIndicator(70, 75);
    expect(result.level).toBe("above_average");
    expect(result.ratio).toBeLessThan(0.96);
  });

  it("classifies high ratio as below_average", () => {
    // index=75mm, ring=72mm → ratio=1.042
    const result = digitRatioIndicator(75, 72);
    expect(result.level).toBe("below_average");
  });

  it("classifies average male ratio correctly", () => {
    // index=73mm, ring=74.5mm → ratio≈0.98
    const result = digitRatioIndicator(73, 74.5);
    expect(result.level).toBe("average");
  });
});

// ─── Athletic ────────────────────────────────────────────────────────────────

describe("athleticPotential", () => {
  it("returns VO2 max range for a 25 year old", () => {
    const result = athleticPotential(178, 75, 25, 17.5);
    expect(result.vo2MaxBaselineRange[0]).toBe(39);
    expect(result.vo2MaxBaselineRange[1]).toBe(49);
  });

  it("trained ceiling is ~40% above baseline", () => {
    const result = athleticPotential(178, 75, 25, 17.5);
    // base=44, ceiling=44*1.4=61.6
    expect(result.vo2MaxTrainedCeiling).toBe(61.6);
  });

  it("large-framed tall person has high strength suitability", () => {
    const result = athleticPotential(185, 90, 25, 19);
    expect(result.sportSuitability.strength).toBe("high");
  });

  it("peak age window is always 24-30", () => {
    const result = athleticPotential(178, 75, 25, 17.5);
    expect(result.peakAgeWindow).toEqual([24, 30]);
  });
});
