import { conformance } from "@calc/core";
import { describe, expect, it } from "vitest";
import { normal } from "./normal.ts";

// Valores de referencia de SciPy 1.18.1, scipy.stats.norm.
describe("Distribución Normal", () => {
  describe("Valores de SciPy", () => {
    it("con μ 0 y σ 1, la densidad en 0 es 0.3989422804014327", () => {
      expect(normal.pdf(0, { mu: 0, sigma: 1 })).toBeCloseTo(0.3989422804014327, 12);
    });

    it("con μ 0 y σ 1, la acumulada en 1.96 es 0.9750021048517795", () => {
      expect(normal.cdf(1.96, { mu: 0, sigma: 1 })).toBeCloseTo(0.9750021048517795, 12);
    });

    it("con μ 10 y σ 2, la densidad en 12 es 0.12098536225957168", () => {
      expect(normal.pdf(12, { mu: 10, sigma: 2 })).toBeCloseTo(0.12098536225957168, 12);
    });

    it("con μ 10 y σ 2, la acumulada en 12 es 0.8413447460685429", () => {
      expect(normal.cdf(12, { mu: 10, sigma: 2 })).toBeCloseTo(0.8413447460685429, 12);
    });
  });

  describe("Función acumulada", () => {
    const params = { mu: 10, sigma: 2 };

    it("vale 0.5 en μ", () => {
      expect(normal.cdf(10, params)).toBeCloseTo(0.5, 12);
    });

    it.each([0.5, 1, 3])("es simétrica alrededor de μ con x = %s", (x) => {
      expect(normal.cdf(10 - x, params) + normal.cdf(10 + x, params)).toBeCloseTo(1, 12);
    });
  });

  describe("Parámetros inválidos", () => {
    it.each([0, -1])("rechaza sigma %d", (sigma) => {
      const result = normal.paramsSchema.safeParse({ mu: 0, sigma });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0]?.message).toBe("sigma debe ser mayor que 0");
    });
  });

  // Valores de referencia de scipy.stats.norm.ppf.
  describe("Percentil", () => {
    it("con μ 0 y σ 1, el cuantil de 0.975 es 1.959963984540054", () => {
      expect(normal.quantile?.(0.975, { mu: 0, sigma: 1 })).toBeCloseTo(1.959963984540054, 9);
    });

    it("con μ 10 y σ 2, el cuantil de 0.95 es 13.289707253902945", () => {
      expect(normal.quantile?.(0.95, { mu: 10, sigma: 2 })).toBeCloseTo(13.289707253902945, 9);
    });

    it("el cuantil de 0.5 es μ", () => {
      expect(normal.quantile?.(0.5, { mu: 10, sigma: 2 })).toBeCloseTo(10, 9);
    });
  });

  describe("Conformidad con Distribution", () => {
    it("pasa con μ 0 y σ 1", () => {
      expect(conformance(normal, { mu: 0, sigma: 1 })).toEqual([]);
    });

    it("pasa con μ 10 y σ 2", () => {
      expect(conformance(normal, { mu: 10, sigma: 2 })).toEqual([]);
    });
  });
});
