import { describe, expect, it } from "vitest";
import {
  distributionIdSchema,
  distributionInfoSchema,
  errorResponseSchema,
  evaluateRequestSchema,
  evaluateResponseSchema,
} from "./schemas.ts";

const params = { alpha: 3, theta: 0.5 };

describe("distributionIdSchema", () => {
  it.each(["uniform", "normal", "exponential", "gamma"])("acepta %s", (id) => {
    expect(distributionIdSchema.safeParse(id).success).toBe(true);
  });

  it.each(["beta", "Gamma", ""])("rechaza %s", (id) => {
    expect(distributionIdSchema.safeParse(id).success).toBe(false);
  });
});

describe("evaluateRequestSchema", () => {
  const parse = (body: unknown) => evaluateRequestSchema.safeParse(body);

  it("usa 200 puntos si la petición no trae points", () => {
    expect(evaluateRequestSchema.parse({ params }).points).toBe(200);
  });

  it("acepta points de 2 a 1000", () => {
    expect(parse({ params, points: 2 }).success).toBe(true);
    expect(parse({ params, points: 1000 }).success).toBe(true);
  });

  it.each([1, 1001, 5000, 200.5])("rechaza points igual a %s", (points) => {
    expect(parse({ params, points }).success).toBe(false);
  });

  it("exige params", () => {
    expect(parse({ points: 200 }).success).toBe(false);
  });

  it("acepta range con from menor que to", () => {
    expect(parse({ params, range: { from: 0, to: 6 } }).success).toBe(true);
  });

  it.each([
    { from: 6, to: 0 },
    { from: 1, to: 1 },
    { from: -1e308, to: 1e308 },
  ])("rechaza range %o", (range) => {
    expect(parse({ params, range }).success).toBe(false);
  });

  it.each([{ from: 1, to: 2 }, { from: 1 }, { to: 2 }])("acepta interval %o", (interval) => {
    expect(parse({ params, interval }).success).toBe(true);
  });

  it.each([{ from: 2, to: 1 }, {}])("rechaza interval %o", (interval) => {
    expect(parse({ params, interval }).success).toBe(false);
  });

  it.each([50, 99.9])("acepta percentile %d", (percentile) => {
    expect(parse({ params, percentile }).success).toBe(true);
  });

  it.each([0, 100])("rechaza percentile %d", (percentile) => {
    expect(parse({ params, percentile }).success).toBe(false);
  });

  it("sin percentile la petición sigue válida y no lo agrega", () => {
    const result = parse({ params });
    expect(result.success).toBe(true);
    expect(result.data).not.toHaveProperty("percentile");
  });
});

describe("evaluateResponseSchema", () => {
  const response = {
    id: "gamma",
    params,
    stats: { mean: 1.5, variance: 0.75, stdDev: 0.8660254037844386 },
    range: { from: 0, to: 5.830127018922193 },
    series: [
      { x: 0, pdf: 0, cdf: 0 },
      { x: 0.029297, pdf: 0.003238, cdf: 0.000032 },
    ],
  };

  it("acepta el ejemplo de docs/api.md", () => {
    expect(evaluateResponseSchema.safeParse(response).success).toBe(true);
  });

  it("acepta probability solo como número", () => {
    const ok = { ...response, probability: 0.4385731106295192 };
    expect(evaluateResponseSchema.safeParse(ok).success).toBe(true);
    const bad = { ...response, probability: "0.43" };
    expect(evaluateResponseSchema.safeParse(bad).success).toBe(false);
  });

  it("acepta percentileValue solo como número", () => {
    const ok = { ...response, percentileValue: 1 };
    expect(evaluateResponseSchema.safeParse(ok).success).toBe(true);
    const bad = { ...response, percentileValue: "1" };
    expect(evaluateResponseSchema.safeParse(bad).success).toBe(false);
  });

  it("rechaza un punto sin cdf", () => {
    const bad = { ...response, series: [{ x: 0, pdf: 0 }] };
    expect(evaluateResponseSchema.safeParse(bad).success).toBe(false);
  });
});

describe("distributionInfoSchema", () => {
  it("acepta el ejemplo de docs/api.md", () => {
    const info = {
      id: "gamma",
      name: "Gamma",
      support: "[0, ∞)",
      maxPoints: 1000,
      parameters: { type: "object", required: ["alpha", "theta"] },
    };
    expect(distributionInfoSchema.safeParse(info).success).toBe(true);
  });
});

describe("errorResponseSchema", () => {
  it("acepta el ejemplo de docs/api.md", () => {
    const error = {
      error: {
        code: "INVALID_PARAMS",
        message: "Los parámetros no son válidos.",
        details: [
          { field: "params.alpha", message: "alpha debe ser un entero" },
          { field: "params.theta", message: "theta debe ser mayor que 0" },
        ],
      },
    };
    expect(errorResponseSchema.safeParse(error).success).toBe(true);
  });

  it("acepta un error sin details", () => {
    const error = { error: { code: "INTERNAL_ERROR", message: "Error interno." } };
    expect(errorResponseSchema.safeParse(error).success).toBe(true);
  });

  it("rechaza un code que no está en el contrato", () => {
    const error = { error: { code: "NOT_FOUND", message: "No existe." } };
    expect(errorResponseSchema.safeParse(error).success).toBe(false);
  });
});
