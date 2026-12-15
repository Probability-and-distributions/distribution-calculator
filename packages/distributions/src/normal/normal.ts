import type { Distribution } from "@calc/core";
import erf from "@stdlib/math-base-special-erf";
import { z } from "zod";

const paramsSchema = z.object({
  // z.number de Zod 4 ya rechaza NaN e infinito.
  mu: z.number({ error: "mu debe ser un número" }).meta({ title: "μ (media)" }),
  sigma: z
    .number({ error: "sigma debe ser un número" })
    .positive({ error: "sigma debe ser mayor que 0" })
    .meta({ title: "σ (desviación estándar)" }),
});

export type NormalParams = z.infer<typeof paramsSchema>;

export const normal: Distribution<NormalParams> = {
  id: "normal",
  name: "Normal",
  support: "(-∞, ∞)",
  paramsSchema,
  pdf: (x, { mu, sigma }) =>
    Math.exp(-((x - mu) ** 2) / (2 * sigma ** 2)) / (sigma * Math.sqrt(2 * Math.PI)),
  cdf: (x, { mu, sigma }) => (1 + erf((x - mu) / (sigma * Math.SQRT2))) / 2,
  mean: ({ mu }) => mu,
  variance: ({ sigma }) => sigma ** 2,
  defaultRange: ({ mu, sigma }) => ({ from: mu - 4 * sigma, to: mu + 4 * sigma }),
};
