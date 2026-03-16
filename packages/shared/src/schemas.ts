import { z } from "zod";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const LoginSchema = RegisterSchema;

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;

// ─── Profile ──────────────────────────────────────────────────────────────────

export const ProfileSchema = z.object({
  dateOfBirth: z.string().date(), // YYYY-MM-DD
  heightCm: z.number().min(100).max(250).optional(),
  weightKg: z.number().min(30).max(300).optional(),
});

export type ProfileInput = z.infer<typeof ProfileSchema>;

// ─── Measurements ─────────────────────────────────────────────────────────────

export const MeasurementType = z.enum([
  "wrist",
  "ankle",
  "waist",
  "shoulder",
  "arm",
  "chest",
  "thigh",
  "calf",
  "index_finger",
  "ring_finger",
]);
export type MeasurementType = z.infer<typeof MeasurementType>;

export const MeasurementSchema = z.object({
  type: MeasurementType,
  valueCm: z.number().min(1).max(300),
  recordedAt: z.string().datetime().optional(),
});

export type MeasurementInput = z.infer<typeof MeasurementSchema>;

// ─── Family History ───────────────────────────────────────────────────────────

export const RelationType = z.enum([
  "father",
  "maternal_grandfather",
  "paternal_grandfather",
]);
export type RelationType = z.infer<typeof RelationType>;

export const NorwoodStageSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
  z.literal(7),
]);

export const BeardDensityScoreSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);

export const FamilyHistorySchema = z.object({
  relation: RelationType,
  heightCm: z.number().min(100).max(250).optional(),
  hairLossStage: NorwoodStageSchema.optional(),
  beardDensityScore: BeardDensityScoreSchema.optional(),
});

export type FamilyHistoryInput = z.infer<typeof FamilyHistorySchema>;

// ─── Guest Prediction Request ─────────────────────────────────────────────────

export const GuestPredictionSchema = z.object({
  profile: z.object({
    ageYears: z.number().min(13).max(80),
    heightCm: z.number().min(100).max(250).optional(),
    weightKg: z.number().min(30).max(300).optional(),
  }),
  measurements: z.object({
    wristCm: z.number().min(10).max(30),
    ankleCm: z.number().min(15).max(40).optional(),
    waistCm: z.number().min(40).max(200).optional(),
    shoulderCm: z.number().min(60).max(200).optional(),
    indexFingerMm: z.number().min(40).max(120).optional(),
    ringFingerMm: z.number().min(40).max(120).optional(),
  }),
  familyHistory: z.object({
    fatherHeightCm: z.number().min(100).max(250).optional(),
    motherHeightCm: z.number().min(100).max(250).optional(),
    maternalGrandfatherHairStage: NorwoodStageSchema.optional(),
    fatherHairStage: NorwoodStageSchema.optional(),
    fatherBeardScore: BeardDensityScoreSchema.optional(),
    maternalGrandfatherBeardScore: BeardDensityScoreSchema.optional(),
  }),
});

export type GuestPredictionInput = z.infer<typeof GuestPredictionSchema>;

// ─── API Response Envelope ────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: string;
  details?: unknown;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export function ok<T>(data: T): ApiSuccess<T> {
  return { ok: true, data };
}

export function err(error: string, details?: unknown): ApiError {
  return { ok: false, error, details };
}
