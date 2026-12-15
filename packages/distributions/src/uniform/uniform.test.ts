import { conformance } from "@calc/core";
import { describe, expect, it } from "vitest";
import { uniform } from "./uniform.ts";

describe("Distribución Uniforme", () => {
  describe("Ejemplo de los apuntes con Unif[0, 1]", () => {
    const params = { a: 0, b: 1 };

    it("la densidad en 0.5 es 1", () => {
      expect(uniform.pdf(0.5, params)).toBeCloseTo(1, 12);
    });

    it("P(X > 0.7) es 1 - F(0.7) = 0.3", () => {
      expect(uniform.cdf(0.7, params)).toBeCloseTo(0.7, 12);
      expect(1 - uniform.cdf(0.7, params)).toBeCloseTo(0.3, 12);
    });

    it("P(0.3 ≤ X ≤ 0.7) es F(0.7) - F(0.3) = 0.4", () => {
      expect(uniform.cdf(0.7, params) - uniform.cdf(0.3, params)).toBeCloseTo(0.4, 12);
    });

    it("la media es 0.5 y la varianza es 1/12", () => {
      expect(uniform.mean(params)).toBeCloseTo(0.5, 12);
      expect(uniform.variance(params)).toBeCloseTo(1 / 12, 12);
    });
  });

  describe("Función de densidad", () => {
    const params = { a: 2, b: 5 };

    it("vale 1 / (b - a) en los extremos a y b", () => {
      expect(uniform.pdf(2, params)).toBeCloseTo(1 / 3, 12);
      expect(uniform.pdf(5, params)).toBeCloseTo(1 / 3, 12);
    });

    it("vale 0 fuera de [a, b]", () => {
      expect(uniform.pdf(1.9, params)).toBe(0);
      expect(uniform.pdf(5.1, params)).toBe(0);
    });
  });

  describe("Función acumulada", () => {
    const params = { a: 2, b: 5 };

    it("vale 0 antes de a", () => {
      expect(uniform.cdf(1, params)).toBe(0);
    });

    it("vale 1 después de b", () => {
      expect(uniform.cdf(6, params)).toBe(1);
    });
  });

  describe("Conformidad con Distribution", () => {
    it("pasa con a 0 y b 1", () => {
      expect(conformance(uniform, { a: 0, b: 1 })).toEqual([]);
    });

    it("pasa con a 2 y b 5", () => {
      expect(conformance(uniform, { a: 2, b: 5 })).toEqual([]);
    });
  });
});
