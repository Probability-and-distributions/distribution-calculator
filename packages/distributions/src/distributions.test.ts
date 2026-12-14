import { conformance } from "@calc/core";
import { describe, expect, it } from "vitest";
import type { ZodType } from "zod";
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

  it("da un defaultRange con from menor que to", () => {
    const { from, to } = uniform.defaultRange(params);
    expect(from).toBeLessThan(to);
  });

  it("pasa conformance", () => {
    expect(conformance(uniform, params)).toEqual([]);
  });
});
