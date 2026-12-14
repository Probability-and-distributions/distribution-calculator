import { describe, expect, it } from "vitest";
import { z } from "zod";
import { conformance } from "./conformance.ts";
import type { Distribution } from "./distribution.ts";

type NoParams = Record<string, never>;

// Uniforme en [0, 2]. El rango incluye sus dos saltos.
const valid: Distribution<NoParams> = {
  id: "uniform",
  name: "Válida",
  support: "[0, 2]",
  paramsSchema: z.object({}).strict(),
  pdf: (x) => (x >= 0 && x <= 2 ? 0.5 : 0),
  cdf: (x) => Math.min(1, Math.max(0, x / 2)),
  mean: () => 1,
  variance: () => 1 / 3,
  defaultRange: () => ({ from: -1, to: 3 }),
};

// Cada falsa rompe una sola regla.
const negativePdf = { ...valid, pdf: (x: number) => (x < 0 ? -1e-6 : valid.pdf(x, {})) };
const decreasingCdf = {
  ...valid,
  cdf: (x: number) => valid.cdf(x, {}) - (x > 1 && x < 1.05 ? 0.01 : 0),
};
const cdfAboveOne = { ...valid, cdf: (x: number) => valid.cdf(x, {}) + (x > 2.9 ? 1e-4 : 0) };
const integralMismatch = { ...valid, pdf: (x: number) => 2 * valid.pdf(x, {}) };

describe("conformance", () => {
  it("devuelve una lista vacía con una distribución que cumple las tres reglas", () => {
    expect(conformance(valid, {})).toEqual([]);
  });

  it("acepta una exponencial con lambda 2, que tiene un salto en 0", () => {
    const exponential = {
      ...valid,
      pdf: (x: number) => (x < 0 ? 0 : 2 * Math.exp(-2 * x)),
      cdf: (x: number) => (x < 0 ? 0 : 1 - Math.exp(-2 * x)),
      defaultRange: () => ({ from: -0.5, to: 5 }),
    };
    expect(conformance(exponential, {})).toEqual([]);
  });

  it("detecta una pdf negativa", () => {
    expect(conformance(negativePdf, {})).toEqual(["pdf-non-negative"]);
  });

  it("detecta una cdf que baja", () => {
    expect(conformance(decreasingCdf, {})).toEqual(["cdf-bounded-non-decreasing"]);
  });

  it("detecta una cdf mayor que 1", () => {
    expect(conformance(cdfAboveOne, {})).toEqual(["cdf-bounded-non-decreasing"]);
  });

  it("detecta una integral de la pdf distinta de F(x2) menos F(x1)", () => {
    expect(conformance(integralMismatch, {})).toEqual(["pdf-integral-matches-cdf"]);
  });

  it.each([
    { from: 1, to: 1 },
    { from: 2, to: 1 },
    { from: 0, to: Infinity },
  ])("rechaza un defaultRange inválido %o", (range) => {
    expect(() => conformance({ ...valid, defaultRange: () => range }, {})).toThrow(RangeError);
  });

  it("trata NaN e infinito como reglas rotas", () => {
    expect(conformance({ ...valid, pdf: () => NaN }, {})).toContain("pdf-non-negative");
    expect(conformance({ ...valid, pdf: () => Infinity }, {})).toContain("pdf-non-negative");
    expect(conformance({ ...valid, cdf: () => NaN }, {})).toContain("cdf-bounded-non-decreasing");
  });

  describe("quantile", () => {
    it("sin quantile no rompe ninguna regla", () => {
      expect(valid.quantile).toBeUndefined();
      expect(conformance(valid, {})).toEqual([]);
    });

    it("acepta un quantile que invierte la cdf", () => {
      expect(conformance({ ...valid, quantile: (p: number) => 2 * p }, {})).toEqual([]);
    });

    it("detecta un quantile que no invierte la cdf", () => {
      const wrong = { ...valid, quantile: (p: number) => p };
      expect(conformance(wrong, {})).toEqual(["quantile-inverts-cdf"]);
    });
  });
});
