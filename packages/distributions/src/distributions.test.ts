import { conformance, distributionIdSchema } from "@calc/core";
import { describe, expect, it } from "vitest";
import { type ZodType, z } from "zod";
import { exponential } from "./exponential/exponential.ts";
import { gamma } from "./gamma/gamma.ts";
import { distributions } from "./index.ts";
import { normal } from "./normal/normal.ts";
import { uniform } from "./uniform/uniform.ts";

function issuesOf(schema: ZodType, v: unknown) {
  return schema.safeParse(v).error?.issues ?? [];
}

describe("uniform", () => {
  const params = { a: 2, b: 5 };

  it("se identifica", () => {
    expect(uniform.id).toBe("uniform");
    expect(uniform.name).toBe("Uniforme");
    expect(uniform.support).toBe("[a, b]");
  });

  it("acepta a menor que b", () => {
    expect(uniform.paramsSchema.parse(params)).toEqual(params);
  });

  it.each([
    { a: 5, b: 5 },
    { a: 6, b: 5 },
  ])("rechaza a mayor o igual que b: %o", (p) => {
    expect(issuesOf(uniform.paramsSchema, p)).toMatchObject([
      { path: ["b"], message: "b debe ser mayor que a" },
    ]);
  });

  it("rechaza un parámetro que no es número", () => {
    expect(issuesOf(uniform.paramsSchema, { a: "2", b: 5 })).toMatchObject([
      { path: ["a"], message: "a debe ser un número" },
    ]);
  });

  it("calcula media y varianza", () => {
    expect(uniform.mean(params)).toBe(3.5);
    expect(uniform.variance(params)).toBe(0.75);
  });

  it("da un defaultRange más ancho que [a, b]", () => {
    const { from, to } = uniform.defaultRange(params);
    expect(from).toBeLessThan(params.a);
    expect(to).toBeGreaterThan(params.b);
  });

  it("pasa conformance", () => {
    expect(conformance(uniform, params)).toEqual([]);
  });
});

describe("normal", () => {
  const params = { mu: 0, sigma: 1 };

  it("se identifica", () => {
    expect(normal.id).toBe("normal");
    expect(normal.name).toBe("Normal");
    expect(normal.support).toBe("(-∞, ∞)");
  });

  it("acepta mu negativo y sigma positivo", () => {
    expect(normal.paramsSchema.parse({ mu: -3, sigma: 0.5 })).toEqual({ mu: -3, sigma: 0.5 });
  });

  it.each([0, -1])("rechaza sigma %d", (sigma) => {
    expect(issuesOf(normal.paramsSchema, { mu: 0, sigma })).toMatchObject([
      { path: ["sigma"], message: "sigma debe ser mayor que 0" },
    ]);
  });

  it("rechaza mu infinito", () => {
    expect(issuesOf(normal.paramsSchema, { mu: Infinity, sigma: 1 })).toMatchObject([
      { path: ["mu"], message: "mu debe ser un número" },
    ]);
  });

  it("calcula media y varianza", () => {
    expect(normal.mean({ mu: 2, sigma: 3 })).toBe(2);
    expect(normal.variance({ mu: 2, sigma: 3 })).toBe(9);
  });

  it("da un defaultRange de mu menos 4 sigma a mu más 4 sigma", () => {
    expect(normal.defaultRange({ mu: 1, sigma: 2 })).toEqual({ from: -7, to: 9 });
  });

  it("pasa conformance", () => {
    expect(conformance(normal, params)).toEqual([]);
  });
});

describe("exponential", () => {
  const params = { lambda: 2 };

  it("se identifica", () => {
    expect(exponential.id).toBe("exponential");
    expect(exponential.name).toBe("Exponencial");
    expect(exponential.support).toBe("[0, ∞)");
  });

  it("acepta lambda positivo", () => {
    expect(exponential.paramsSchema.parse(params)).toEqual(params);
  });

  it.each([0, -2])("rechaza lambda %d", (lambda) => {
    expect(issuesOf(exponential.paramsSchema, { lambda })).toMatchObject([
      { path: ["lambda"], message: "lambda debe ser mayor que 0" },
    ]);
  });

  it("usa lambda como tasa", () => {
    expect(exponential.mean(params)).toBe(0.5);
    expect(exponential.variance(params)).toBe(0.25);
  });

  it("da un defaultRange de 0 a 6 medias", () => {
    expect(exponential.defaultRange(params)).toEqual({ from: 0, to: 3 });
  });

  it("pasa conformance", () => {
    expect(conformance(exponential, params)).toEqual([]);
  });
});

describe("gamma", () => {
  const params = { alpha: 3, theta: 2 };

  it("se identifica", () => {
    expect(gamma.id).toBe("gamma");
    expect(gamma.name).toBe("Gamma");
    expect(gamma.support).toBe("[0, ∞)");
  });

  it("acepta alpha entero y theta positivo", () => {
    expect(gamma.paramsSchema.parse(params)).toEqual(params);
  });

  it("rechaza alpha 2.5", () => {
    expect(issuesOf(gamma.paramsSchema, { alpha: 2.5, theta: 2 })).toMatchObject([
      { path: ["alpha"], message: "alpha debe ser un entero" },
    ]);
  });

  it("rechaza alpha 0", () => {
    expect(issuesOf(gamma.paramsSchema, { alpha: 0, theta: 2 })).toMatchObject([
      { path: ["alpha"], message: "alpha debe ser mayor o igual a 1" },
    ]);
  });

  it("acepta alpha 700 y rechaza 701", () => {
    expect(gamma.paramsSchema.parse({ alpha: 700, theta: 1 })).toEqual({ alpha: 700, theta: 1 });
    expect(issuesOf(gamma.paramsSchema, { alpha: 701, theta: 1 })).toMatchObject([
      { path: ["alpha"], message: "alpha debe ser menor o igual a 700" },
    ]);
  });

  it("rechaza theta 0", () => {
    expect(issuesOf(gamma.paramsSchema, { alpha: 3, theta: 0 })).toMatchObject([
      { path: ["theta"], message: "theta debe ser mayor que 0" },
    ]);
  });

  it("calcula media y varianza con theta como escala", () => {
    expect(gamma.mean(params)).toBe(6);
    expect(gamma.variance(params)).toBe(12);
  });

  it("con alpha 1 y theta 2 coincide con la exponencial de lambda 0.5", () => {
    const g = { alpha: 1, theta: 2 };
    const e = { lambda: 0.5 };
    expect(gamma.mean(g)).toBe(exponential.mean(e));
    expect(gamma.variance(g)).toBe(exponential.variance(e));
  });

  it("da un defaultRange de 0 a la media más 5 desviaciones", () => {
    expect(gamma.defaultRange({ alpha: 4, theta: 1 })).toEqual({ from: 0, to: 14 });
  });

  it("publica alpha entero entre 1 y 700 y theta mayor que 0 en JSON Schema", () => {
    const schema = z.toJSONSchema(gamma.paramsSchema);
    expect(schema).toMatchObject({
      properties: {
        alpha: { type: "integer", minimum: 1, maximum: 700, title: "α (forma)" },
        theta: { type: "number", exclusiveMinimum: 0, title: "θ (escala)" },
      },
    });
  });

  it("pasa conformance", () => {
    expect(conformance(gamma, params)).toEqual([]);
  });
});

describe("registro", () => {
  it("tiene una distribución por cada DistributionId", () => {
    expect(Object.keys(distributions).sort()).toEqual([...distributionIdSchema.options].sort());
  });

  it("guarda cada distribución con su propio id y sin repetir", () => {
    const ids = Object.values(distributions).map((d) => d.id);
    expect(new Set(ids).size).toBe(4);
    for (const [key, dist] of Object.entries(distributions)) {
      expect(dist.id).toBe(key);
    }
  });
});
