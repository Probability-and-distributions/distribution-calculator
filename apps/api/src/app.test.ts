import { distributionInfoSchema, errorResponseSchema } from "@calc/core";
import { distributions } from "@calc/distributions";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { app } from "./app.ts";

describe("GET /health", () => {
  it("responde 200 con status ok", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });
});

const ids = Object.keys(distributions) as (keyof typeof distributions)[];

describe("GET /api/v1/distributions", () => {
  it("lista las cuatro distribuciones con su esquema", async () => {
    const res = await app.request("/api/v1/distributions");
    expect(res.status).toBe(200);
    const body = z.array(distributionInfoSchema).parse(await res.json());
    expect(body.map((d) => d.id)).toEqual(["uniform", "normal", "exponential", "gamma"]);
  });
});

describe("GET /api/v1/distributions/{id}", () => {
  it.each(ids)("devuelve la información de %s", async (id) => {
    const res = await app.request(`/api/v1/distributions/${id}`);
    expect(res.status).toBe(200);
    const body = distributionInfoSchema.parse(await res.json());
    expect(body).toMatchObject({ id, name: distributions[id].name, maxPoints: 1000 });
    expect(body.parameters).toEqual(z.toJSONSchema(distributions[id].paramsSchema));
  });

  it("coincide con el ejemplo de gamma de api.md", async () => {
    const body = await (await app.request("/api/v1/distributions/gamma")).json();
    expect(body).toMatchObject({
      id: "gamma",
      name: "Gamma",
      support: "[0, ∞)",
      maxPoints: 1000,
      parameters: {
        type: "object",
        required: ["alpha", "theta"],
        properties: {
          alpha: { type: "integer", minimum: 1, maximum: 700, title: "α (forma)" },
          theta: { type: "number", exclusiveMinimum: 0, title: "θ (escala)" },
        },
      },
    });
  });

  it("responde 404 UNKNOWN_DISTRIBUTION con un id desconocido", async () => {
    const res = await app.request("/api/v1/distributions/beta");
    expect(res.status).toBe(404);
    expect(errorResponseSchema.parse(await res.json()).error).toEqual({
      code: "UNKNOWN_DISTRIBUTION",
      message: "La distribución no existe.",
    });
  });
});
