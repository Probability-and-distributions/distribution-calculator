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

/**
 * Calcula ln(n!) para evitar desbordamientos numéricos al calcular factoriales grandes.
 */
function logFactorial(n: number): number {
  let result = 0;

  for (let i = 2; i <= n; i++) {
    result += Math.log(i);
  }

  return result;
}

/**
 * Función de densidad de probabilidad Gamma.
 *
 * f(x) = x^(alpha-1) * exp(-x/theta) / (factorial(alpha-1) * theta^alpha)
 */
function gammaPDF(x: number, alpha: number, theta: number): number {
  if (x < 0) return 0;

  // Caso especial en el límite inferior.
  if (x === 0) {
    return alpha === 1 ? 1 / theta : 0;
  }

  if (x === Infinity) return 0;

  const z = x / theta;

  const logPdf = (alpha - 1) * Math.log(x) - z - logFactorial(alpha - 1) - alpha * Math.log(theta);

  return Math.exp(logPdf);
}

/**
 * Calcula directamente la CDF mediante la suma de la cola inferior.
 *
 * P(alpha, z) = exp(-z) * z^alpha / alpha! * (1 + z/(alpha+1) + ...)
 *
 * Se utiliza cuando z < alpha para evitar la cancelación numérica que aparece al calcular 1 - survival.
 */
function gammaCDFLower(z: number, alpha: number): number {
  let term = Math.exp(-z + alpha * Math.log(z) - logFactorial(alpha));
  let sum = term;
  let k = alpha;

  while (term > sum * Number.EPSILON) {
    k += 1;
    term *= z / k;
    sum += term;
  }

  return sum;
}

/**
 * Calcula la probabilidad de supervivencia Gamma:
 *
 * Q(alpha, z) = exp(-z) * sum(z^k / k!)
 *
 * La suma se calcula en escala logarítmica para reducir problemas de desbordamiento numérico.
 */
function gammaSurvival(z: number, alpha: number): number {
  let maxLog = 0;
  let scaledSum = 1;
  let logTerm = 0;

  for (let k = 1; k < alpha; k++) {
    logTerm += Math.log(z) - Math.log(k);

    if (logTerm > maxLog) {
      scaledSum = scaledSum * Math.exp(maxLog - logTerm) + 1;
      maxLog = logTerm;
    } else {
      scaledSum += Math.exp(logTerm - maxLog);
    }
  }

  return Math.exp(-z + maxLog) * scaledSum;
}

/**
 * Función de distribución acumulada Gamma.
 *
 * Se utiliza el cálculo directo de la cola inferior cuando z < alpha y el complemento de la supervivencia cuando z >= alpha.
 */
function gammaCDF(x: number, alpha: number, theta: number): number {
  if (x <= 0) return 0;

  const z = x / theta;

  if (z === Infinity) return 1;
  if (z === 0) return 0;

  // Región inferior: calculamos la CDF directamente.
  if (z < alpha) {
    return gammaCDFLower(z, alpha);
  }

  // Región superior: calculamos la supervivencia y su complemento.
  const survival = gammaSurvival(z, alpha);

  return Math.max(0, Math.min(1, 1 - survival));
}

export const gamma: Distribution<GammaParams> = {
  id: "gamma",
  name: "Gamma",
  support: "[0, ∞)",
  paramsSchema,
  pdf: (x, { alpha, theta }) => gammaPDF(x, alpha, theta),
  cdf: (x, { alpha, theta }) => gammaCDF(x, alpha, theta),
  mean: ({ alpha, theta }) => alpha * theta,
  variance: ({ alpha, theta }) => alpha * theta ** 2,
  defaultRange: ({ alpha, theta }) => ({
    from: 0,
    to: alpha * theta + 5 * theta * Math.sqrt(alpha),
  }),
};
