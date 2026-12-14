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
  // El equipo Uniforme escribe la densidad.
  pdf: () => 0,
  // El equipo Uniforme escribe la acumulada.
  cdf: () => 0,
  mean: ({ a, b }) => (a + b) / 2,
  variance: ({ a, b }) => (b - a) ** 2 / 12,
  defaultRange: ({ a, b }) => {
    // Margen provisional del 10 por ciento a cada lado. Lo decide el equipo Uniforme.
    const margin = (b - a) * 0.1;
    return { from: a - margin, to: b + margin };
  },
};
