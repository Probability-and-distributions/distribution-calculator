import type { Distribution } from "@calc/core";
import { z } from "zod";

const paramsSchema = z
  .object({
    a: z.number({ error: "a debe ser un número" }).meta({ title: "a (extremo izquierdo)" }),
    b: z.number({ error: "b debe ser un número" }).meta({ title: "b (extremo derecho)" }),
  })
  .refine((p) => p.a < p.b, { path: ["b"], error: "b debe ser mayor que a" });

export type UniformParams = z.infer<typeof paramsSchema>;

export const uniform: Distribution<UniformParams> = {
  id: "uniform",
  name: "Uniforme",
  support: "[a, b]",
  paramsSchema,
  pdf: (x, { a, b }) => (x >= a && x <= b ? 1 / (b - a) : 0),
  cdf: (x, { a, b }) => Math.min(1, Math.max(0, (x - a) / (b - a))),
  mean: ({ a, b }) => (a + b) / 2,
  variance: ({ a, b }) => (b - a) ** 2 / 12,
  defaultRange: ({ a, b }) => {
    // Margen del 10 por ciento a cada lado para que se vean los saltos. Lo decidió el equipo Uniforme.
    const margin = (b - a) * 0.1;
    return { from: a - margin, to: b + margin };
  },
};
