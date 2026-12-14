import type { Distribution } from "@calc/core";
import { z } from "zod";

const paramsSchema = z.object({
  // alpha es entero para que la acumulada sea una suma finita. Ver ADR 0007.
  alpha: z
    .number({ error: "alpha debe ser un número" })
    .int({ error: "alpha debe ser un entero" })
    .min(1, { error: "alpha debe ser mayor o igual a 1" })
    .max(700, { error: "alpha debe ser menor o igual a 700" })
    .meta({ title: "α (forma)" }),
  // theta es la escala, no la tasa. theta = 1 / lambda.
  theta: z
    .number({ error: "theta debe ser un número" })
    .positive({ error: "theta debe ser mayor que 0" })
    .meta({ title: "θ (escala)" }),
});

export type GammaParams = z.infer<typeof paramsSchema>;

export const gamma: Distribution<GammaParams> = {
  id: "gamma",
  name: "Gamma",
  support: "[0, ∞)",
  paramsSchema,
  // El equipo Gamma escribe la densidad.
  pdf: () => 0,
  // El equipo Gamma escribe la acumulada.
  cdf: () => 0,
  mean: ({ alpha, theta }) => alpha * theta,
  variance: ({ alpha, theta }) => alpha * theta ** 2,
  defaultRange: ({ alpha, theta }) => ({
    from: 0,
    to: alpha * theta + 5 * theta * Math.sqrt(alpha),
  }),
};
