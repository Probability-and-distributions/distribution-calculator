import { z } from "zod";
import { errorCodes } from "./errors.ts";

export const MAX_POINTS = 1000;
export const DEFAULT_POINTS = 200;

export const distributionIdSchema = z.enum(["uniform", "normal", "exponential", "gamma"]);

const xRangeSchema = z
  .object({ from: z.number(), to: z.number() })
  .refine((r) => r.from < r.to && Number.isFinite(r.to - r.from), "from debe ser menor que to");

// Con los dos extremos, el contrato exige from menor que to.
const intervalSchema = z
  .object({ from: z.number().optional(), to: z.number().optional() })
  .refine((i) => i.from !== undefined || i.to !== undefined, "interval necesita from o to")
  .refine(
    (i) => i.from === undefined || i.to === undefined || i.from < i.to,
    "from debe ser menor que to",
  );

// Cada distribución valida params con su propio paramsSchema. Aquí solo se exige el objeto.
export const evaluateRequestSchema = z.object({
  params: z.record(z.string(), z.unknown()),
  points: z.number().int().min(2).max(MAX_POINTS).default(DEFAULT_POINTS),
  range: xRangeSchema.optional(),
  interval: intervalSchema.optional(),
});

export const evaluateResponseSchema = z.object({
  id: distributionIdSchema,
  params: z.record(z.string(), z.unknown()),
  stats: z.object({ mean: z.number(), variance: z.number(), stdDev: z.number() }),
  range: z.object({ from: z.number(), to: z.number() }),
  series: z.array(z.object({ x: z.number(), pdf: z.number(), cdf: z.number() })),
  probability: z.number().optional(),
});

export const distributionInfoSchema = z.object({
  id: distributionIdSchema,
  name: z.string(),
  support: z.string(),
  maxPoints: z.number().int(),
  /** JSON Schema generado desde el paramsSchema de la distribución. */
  parameters: z.record(z.string(), z.unknown()),
});

// docs/api.md no dice si details es obligatorio. Queda opcional.
export const errorResponseSchema = z.object({
  error: z.object({
    code: z.enum(errorCodes),
    message: z.string(),
    details: z.array(z.object({ field: z.string(), message: z.string() })).optional(),
  }),
});

export type DistributionId = z.infer<typeof distributionIdSchema>;
export type EvaluateRequest = z.infer<typeof evaluateRequestSchema>;
export type EvaluateResponse = z.infer<typeof evaluateResponseSchema>;
export type DistributionInfo = z.infer<typeof distributionInfoSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
