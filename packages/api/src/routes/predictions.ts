import { Hono } from "hono";
import { eq, and, desc } from "drizzle-orm";
import {
  profiles,
  measurements,
  familyHistory,
  predictions,
} from "@maxapp/db";
import type { Database } from "@maxapp/db";
import { GuestPredictionSchema, ok, err } from "@maxapp/shared";
import {
  predictHeight,
  musclePotential,
  hairLossPrediction,
  idealWeightRange,
  frameAnalysis,
  beardPotential,
  digitRatioIndicator,
  athleticPotential,
} from "@maxapp/calculators";
import { requireAuth } from "../middleware.js";

export function predictionRoutes(db: Database): Hono {
  const app = new Hono();

  // Stateless guest endpoint — no auth, no persistence
  app.post("/guest", async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = GuestPredictionSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(err("Validation error", parsed.error.flatten()), 400);
    }

    const result = computePredictions(parsed.data);
    return c.json(ok(result));
  });

  // Authenticated: compute predictions from stored data
  app.get("/", requireAuth, async (c) => {
    const userId = c.get("userId") as string;
    const stored = await db
      .select()
      .from(predictions)
      .where(eq(predictions.userId, userId))
      .orderBy(desc(predictions.generatedAt))
      .limit(50);

    return c.json(ok(stored));
  });

  // Authenticated: trigger fresh prediction compute + persist
  app.post("/compute", requireAuth, async (c) => {
    const userId = c.get("userId") as string;

    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, userId))
      .limit(1);

    const measurementRows = await db
      .select()
      .from(measurements)
      .where(eq(measurements.userId, userId))
      .orderBy(desc(measurements.recordedAt));

    const familyRows = await db
      .select()
      .from(familyHistory)
      .where(eq(familyHistory.userId, userId));

    // Build input from stored data
    const getMeasurement = (type: string): number | undefined => {
      const row = measurementRows.find((m) => m.type === type);
      return row ? parseFloat(row.valueCm) : undefined;
    };

    const getFamily = (relation: string) =>
      familyRows.find((f) => f.relation === relation);

    const wristCm = getMeasurement("wrist");
    const ankleCm = getMeasurement("ankle");
    const heightCm = profile?.heightCm ? parseFloat(profile.heightCm) : undefined;
    const weightKg = profile?.weightKg ? parseFloat(profile.weightKg) : undefined;

    if (!wristCm) {
      return c.json(err("Wrist measurement required to compute predictions"), 422);
    }

    const ageYears = profile?.dateOfBirth
      ? Math.floor(
          (Date.now() - new Date(profile.dateOfBirth).getTime()) /
            (365.25 * 24 * 60 * 60 * 1000),
        )
      : undefined;

    const father = getFamily("father");
    const mgf = getFamily("maternal_grandfather");

    const guestInput: Parameters<typeof computePredictions>[0] = {
      profile: {
        ageYears: ageYears ?? 25,
        heightCm,
        weightKg,
      },
      measurements: {
        wristCm,
        ankleCm,
        waistCm: getMeasurement("waist"),
        shoulderCm: getMeasurement("shoulder"),
        indexFingerMm: getMeasurement("index_finger")
          ? getMeasurement("index_finger")! * 10
          : undefined,
        ringFingerMm: getMeasurement("ring_finger")
          ? getMeasurement("ring_finger")! * 10
          : undefined,
      },
      familyHistory: {
        fatherHeightCm: father?.heightCm ? parseFloat(father.heightCm) : undefined,
        motherHeightCm: undefined, // stored separately if provided
        maternalGrandfatherHairStage: mgf?.hairLossStage
          ? (mgf.hairLossStage as 1 | 2 | 3 | 4 | 5 | 6 | 7)
          : undefined,
        fatherHairStage: father?.hairLossStage
          ? (father.hairLossStage as 1 | 2 | 3 | 4 | 5 | 6 | 7)
          : undefined,
        fatherBeardScore: father?.beardDensityScore
          ? (father.beardDensityScore as 1 | 2 | 3 | 4)
          : undefined,
        maternalGrandfatherBeardScore: mgf?.beardDensityScore
          ? (mgf.beardDensityScore as 1 | 2 | 3 | 4)
          : undefined,
      },
    };

    const result = computePredictions(guestInput);

    // Persist each module result
    const modules = Object.entries(result) as [string, unknown][];
    for (const [module, resultJson] of modules) {
      await db
        .insert(predictions)
        .values({ userId, module, resultJson: resultJson as Record<string, unknown> });
    }

    return c.json(ok(result));
  });

  return app;
}

// ─── Core computation ────────────────────────────────────────────────────────

function computePredictions(
  input: Parameters<typeof GuestPredictionSchema.parse>[0],
): Record<string, unknown> {
  const { profile, measurements: m, familyHistory: fh } = input;
  const result: Record<string, unknown> = {};

  // Height
  if (fh.fatherHeightCm && fh.motherHeightCm) {
    result["height"] = predictHeight(
      fh.fatherHeightCm,
      fh.motherHeightCm,
      profile.ageYears,
    );
  }

  // Muscle
  if (m.ankleCm && profile.heightCm) {
    result["muscle"] = musclePotential(m.wristCm, m.ankleCm, profile.heightCm);
  }

  // Hair
  if (fh.maternalGrandfatherHairStage && fh.fatherHairStage) {
    result["hair"] = hairLossPrediction(
      fh.maternalGrandfatherHairStage,
      fh.fatherHairStage,
      profile.ageYears,
    );
  }

  // Weight
  if (profile.heightCm) {
    result["weight"] = idealWeightRange(profile.heightCm, m.wristCm);
  }

  // Frame
  if (profile.heightCm) {
    result["frame"] = frameAnalysis(
      m.wristCm,
      profile.heightCm,
      m.waistCm,
      m.shoulderCm,
    );
  }

  // Beard
  if (fh.fatherBeardScore && fh.maternalGrandfatherBeardScore) {
    result["beard"] = beardPotential(
      fh.fatherBeardScore,
      fh.maternalGrandfatherBeardScore,
      profile.ageYears,
    );
  }

  // Testosterone indicator
  if (m.indexFingerMm && m.ringFingerMm) {
    result["testosterone"] = digitRatioIndicator(m.indexFingerMm, m.ringFingerMm);
  }

  // Athletic
  if (profile.heightCm && profile.weightKg) {
    result["athletic"] = athleticPotential(
      profile.heightCm,
      profile.weightKg,
      profile.ageYears,
      m.wristCm,
    );
  }

  return result;
}
