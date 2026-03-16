import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { profiles, measurements, familyHistory } from "@maxapp/db";
import type { Database } from "@maxapp/db";
import {
  ProfileSchema,
  MeasurementSchema,
  FamilyHistorySchema,
  ok,
  err,
} from "@maxapp/shared";
import { requireAuth } from "../middleware.js";

export function userRoutes(db: Database): Hono {
  const app = new Hono();

  app.use("*", requireAuth);

  // ── Profile ────────────────────────────────────────────────────────────────

  app.get("/me", async (c) => {
    const userId = c.get("userId") as string;

    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, userId))
      .limit(1);

    return c.json(ok(profile ?? null));
  });

  app.put("/me/profile", async (c) => {
    const userId = c.get("userId") as string;
    const body = await c.req.json().catch(() => null);
    const parsed = ProfileSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(err("Validation error", parsed.error.flatten()), 400);
    }

    const { dateOfBirth, heightCm, weightKg } = parsed.data;

    const existing = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.userId, userId))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(profiles)
        .set({
          dateOfBirth,
          heightCm: heightCm?.toString(),
          weightKg: weightKg?.toString(),
          updatedAt: new Date(),
        })
        .where(eq(profiles.userId, userId));
    } else {
      await db.insert(profiles).values({
        userId,
        dateOfBirth,
        heightCm: heightCm?.toString(),
        weightKg: weightKg?.toString(),
      });
    }

    return c.json(ok({ updated: true }));
  });

  // ── Measurements ───────────────────────────────────────────────────────────

  app.get("/me/measurements", async (c) => {
    const userId = c.get("userId") as string;
    const rows = await db
      .select()
      .from(measurements)
      .where(eq(measurements.userId, userId));
    return c.json(ok(rows));
  });

  app.post("/me/measurements", async (c) => {
    const userId = c.get("userId") as string;
    const body = await c.req.json().catch(() => null);
    const parsed = MeasurementSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(err("Validation error", parsed.error.flatten()), 400);
    }

    const { type, valueCm, recordedAt } = parsed.data;
    const [row] = await db
      .insert(measurements)
      .values({
        userId,
        type,
        valueCm: valueCm.toString(),
        recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
      })
      .returning();

    return c.json(ok(row), 201);
  });

  // ── Family History ─────────────────────────────────────────────────────────

  app.get("/me/family", async (c) => {
    const userId = c.get("userId") as string;
    const rows = await db
      .select()
      .from(familyHistory)
      .where(eq(familyHistory.userId, userId));
    return c.json(ok(rows));
  });

  app.put("/me/family/:relation", async (c) => {
    const userId = c.get("userId") as string;
    const body = await c.req.json().catch(() => null);
    const parsed = FamilyHistorySchema.safeParse({
      ...body,
      relation: c.req.param("relation"),
    });
    if (!parsed.success) {
      return c.json(err("Validation error", parsed.error.flatten()), 400);
    }

    const { relation, heightCm, hairLossStage, beardDensityScore } = parsed.data;

    const existing = await db
      .select({ id: familyHistory.id })
      .from(familyHistory)
      .where(
        and(
          eq(familyHistory.userId, userId),
          eq(familyHistory.relation, relation),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(familyHistory)
        .set({
          heightCm: heightCm?.toString(),
          hairLossStage,
          beardDensityScore,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(familyHistory.userId, userId),
            eq(familyHistory.relation, relation),
          ),
        );
    } else {
      await db.insert(familyHistory).values({
        userId,
        relation,
        heightCm: heightCm?.toString(),
        hairLossStage,
        beardDensityScore,
      });
    }

    return c.json(ok({ updated: true }));
  });

  return app;
}

