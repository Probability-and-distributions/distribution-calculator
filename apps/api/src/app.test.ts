import { distributionInfoSchema, errorResponseSchema, evaluateResponseSchema } from "@calc/core";
import { distributions } from "@calc/distributions";
import { afterEach, describe, expect, it, vi } from "vitest";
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

const examples = {
  uniform: { a: 2, b: 5 },
  normal: { mu: 0, sigma: 1 },
  exponential: { lambda: 0.5 },
  gamma: { alpha: 3, theta: 0.5 },
};

function evaluate(id: string, body: unknown) {
  return app.request(`/api/v1/distributions/${id}/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function errorOf(res: Response) {
  return errorResponseSchema.parse(await res.json()).error;
}

describe("POST /api/v1/distributions/{id}/evaluate", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(ids)("evalúa %s con 200 puntos por defecto y cumple el esquema", async (id) => {
    const res = await evaluate(id, { params: examples[id] });
    expect(res.status).toBe(200);
    const body = evaluateResponseSchema.parse(await res.json());
    expect(body).toMatchObject({ id, params: examples[id] });
    expect(body.series).toHaveLength(200);
    expect(body).not.toHaveProperty("probability");
  });

  it("da las estadísticas y el rango del ejemplo de api.md", async () => {
    const body = await (await evaluate("gamma", { params: examples.gamma, points: 200 })).json();
    expect(body.stats).toEqual({ mean: 1.5, variance: 0.75, stdDev: 0.8660254037844386 });
    expect(body.range).toEqual({ from: 0, to: 5.830127018922193 });
  });

  it("usa el range de la petición", async () => {
    const body = await (
      await evaluate("normal", { params: examples.normal, range: { from: -1, to: 1 } })
    ).json();
    expect(body.range).toEqual({ from: -1, to: 1 });
    expect(body.series[0].x).toBe(-1);
    expect(body.series.at(-1).x).toBe(1);
  });

  it.each([2, 1000])("acepta points %d", async (points) => {
    const body = await (await evaluate("normal", { params: examples.normal, points })).json();
    expect(body.series).toHaveLength(points);
  });

  it.each([
    ["points 1", { points: 1 }],
    ["points 1001", { points: 1001 }],
    ["points 2.5", { points: 2.5 }],
    ["range invertido", { range: { from: 2, to: 1 } }],
    ["interval invertido", { interval: { from: 2, to: 1 } }],
  ])("rechaza %s con 400 INVALID_REQUEST", async (_, extra) => {
    const res = await evaluate("normal", { params: examples.normal, ...extra });
    expect(res.status).toBe(400);
    expect((await errorOf(res)).code).toBe("INVALID_REQUEST");
  });

  it("rechaza JSON mal formado con 400 INVALID_REQUEST", async () => {
    const res = await evaluate("normal", "{ params: ");
    expect(res.status).toBe(400);
    expect((await errorOf(res)).code).toBe("INVALID_REQUEST");
  });

  it("rechaza alpha 2.5 y theta 0 con los details de api.md", async () => {
    const res = await evaluate("gamma", { params: { alpha: 2.5, theta: 0 } });
    expect(res.status).toBe(400);
    expect(await errorOf(res)).toEqual({
      code: "INVALID_PARAMS",
      message: "Los parámetros no son válidos.",
      details: [
        { field: "params.alpha", message: "alpha debe ser un entero" },
        { field: "params.theta", message: "theta debe ser mayor que 0" },
      ],
    });
  });

  it("responde 404 UNKNOWN_DISTRIBUTION con un id desconocido aunque el cuerpo sea inválido", async () => {
    const res = await evaluate("beta", { points: 1 });
    expect(res.status).toBe(404);
    expect((await errorOf(res)).code).toBe("UNKNOWN_DISTRIBUTION");
  });

  it("responde 500 CALCULATION_ERROR si una pdf devuelve NaN, sin el detalle interno", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(distributions.normal, "pdf").mockReturnValue(Number.NaN);
    const res = await evaluate("normal", { params: examples.normal });
    const text = await res.text();
    expect(res.status).toBe(500);
    expect(JSON.parse(text).error.code).toBe("CALCULATION_ERROR");
    expect(text).not.toContain("NaN");
    expect(text).not.toContain("normal:");
  });

  it("responde 500 INTERNAL_ERROR si una distribución lanza otro error", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(distributions.normal, "mean").mockImplementation(() => {
      throw new Error("detalle secreto");
    });
    const res = await evaluate("normal", { params: examples.normal });
    expect(res.status).toBe(500);
    expect((await errorOf(res)).code).toBe("INTERNAL_ERROR");
  });

  it.each(ids)("responde %s con 1000 puntos en menos de 500 ms", async (id) => {
    const start = performance.now();
    const res = await evaluate(id, { params: examples[id], points: 1000 });
    expect(res.status).toBe(200);
    expect(performance.now() - start).toBeLessThan(500);
  });
});

describe("mensajes de la petición en español", () => {
  it.each([
    [{ points: 1001 }, "points", "Demasiado grande: se esperaba que número fuera <=1000"],
    [{ points: "x" }, "points", "Entrada inválida: se esperaba número, recibido texto"],
    [{ range: { from: 2, to: 1 } }, "range", "from debe ser menor que to"],
    [{ interval: {} }, "interval", "interval necesita from o to"],
  ])("%j da su detalle en español", async (extra, field, message) => {
    const res = await evaluate("normal", { params: examples.normal, ...extra });
    expect((await errorOf(res)).details).toEqual([{ field, message }]);
  });
});

describe("probabilidad de un intervalo", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    [{ from: 1, to: 3 }, 0.2],
    [{ from: 1 }, 0.9],
    [{ to: 3 }, 0.3],
  ])("con interval %j calcula %d desde la acumulada", async (interval, expected) => {
    vi.spyOn(distributions.normal, "cdf").mockImplementation((x) => x / 10);
    const body = await (await evaluate("normal", { params: examples.normal, interval })).json();
    expect(evaluateResponseSchema.parse(body).probability).toBeCloseTo(expected, 12);
  });

  it("con la cdf real, gamma alpha 3 theta 0.5 e interval de 1 a 2 da 0.4385731106295192", async () => {
    const interval = { from: 1, to: 2 };
    const body = await (await evaluate("gamma", { params: examples.gamma, interval })).json();
    expect(evaluateResponseSchema.parse(body).probability).toBeCloseTo(0.4385731106295192, 12);
  });

  it("con la cdf real, uniforme a 0 b 1 e interval de 0.3 a 0.7 da 0.4", async () => {
    const interval = { from: 0.3, to: 0.7 };
    const body = await (await evaluate("uniform", { params: { a: 0, b: 1 }, interval })).json();
    expect(evaluateResponseSchema.parse(body).probability).toBeCloseTo(0.4, 12);
  });

  it("con la cdf real, normal mu 0 sigma 1 e interval de -1.96 a 1.96 da 0.950004209703559", async () => {
    const interval = { from: -1.96, to: 1.96 };
    const body = await (await evaluate("normal", { params: examples.normal, interval })).json();
    expect(evaluateResponseSchema.parse(body).probability).toBeCloseTo(0.950004209703559, 12);
  });

  it("responde 500 CALCULATION_ERROR si la acumulada del intervalo no es finita", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(distributions.normal, "cdf").mockImplementation((x) => (x === 100 ? Number.NaN : 0));
    const res = await evaluate("normal", { params: examples.normal, interval: { from: 100 } });
    expect(res.status).toBe(500);
    expect((await errorOf(res)).code).toBe("CALCULATION_ERROR");
  });
});

describe("percentil", () => {
  // Ninguna distribución tiene quantile todavía. Se asigna uno falso a la normal.
  afterEach(() => {
    delete distributions.normal.quantile;
    vi.restoreAllMocks();
  });

  it("con percentile 90 llama a quantile con 0.9 y devuelve su valor", async () => {
    const quantile = vi.fn(() => 1.25);
    distributions.normal.quantile = quantile;
    const body = await (
      await evaluate("normal", { params: examples.normal, percentile: 90 })
    ).json();
    expect(quantile).toHaveBeenCalledWith(0.9, examples.normal);
    expect(evaluateResponseSchema.parse(body).percentileValue).toBe(1.25);
  });

  it("sin percentile la respuesta no trae percentileValue", async () => {
    distributions.normal.quantile = vi.fn(() => 1.25);
    const body = await (await evaluate("normal", { params: examples.normal })).json();
    expect(body).not.toHaveProperty("percentileValue");
  });

  it("con gamma responde 400 INVALID_REQUEST porque no ofrece percentil", async () => {
    const res = await evaluate("gamma", { params: examples.gamma, percentile: 90 });
    expect(res.status).toBe(400);
    const error = await errorOf(res);
    expect(error.code).toBe("INVALID_REQUEST");
    expect(error.details).toEqual([
      { field: "percentile", message: "Esta distribución no ofrece percentil." },
    ]);
  });

  it("responde 500 CALCULATION_ERROR si quantile no es finito", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    distributions.normal.quantile = () => Number.NaN;
    const res = await evaluate("normal", { params: examples.normal, percentile: 90 });
    expect(res.status).toBe(500);
    expect((await errorOf(res)).code).toBe("CALCULATION_ERROR");
  });
});

describe("parámetros finitos que dan resultados infinitos", () => {
  it.each([
    ["normal", { mu: 0, sigma: 1e200 }],
    ["exponential", { lambda: 1e-320 }],
    ["uniform", { a: -1e308, b: 1e308 }],
  ])("%s con %j responde 400 INVALID_PARAMS", async (id, params) => {
    const res = await evaluate(id, { params });
    expect(res.status).toBe(400);
    expect(await errorOf(res)).toEqual({
      code: "INVALID_PARAMS",
      message: "Los parámetros no son válidos.",
      details: [
        {
          field: "params",
          message: "Los parámetros dan una media, una varianza o un rango que no son finitos.",
        },
      ],
    });
  });
});

describe("documentación", () => {
  it("/openapi.json describe las rutas del contrato", async () => {
    const res = await app.request("/openapi.json");
    expect(res.status).toBe(200);
    const doc = await res.json();
    expect(Object.keys(doc.paths).sort()).toEqual([
      "/api/v1/distributions",
      "/api/v1/distributions/{id}",
      "/api/v1/distributions/{id}/evaluate",
      "/health",
    ]);
    const evaluatePath = doc.paths["/api/v1/distributions/{id}/evaluate"].post;
    expect(evaluatePath.parameters[0].schema.enum).toEqual(ids);
    expect(Object.keys(evaluatePath.responses).sort()).toEqual(["200", "400", "404", "500"]);
    expect(Object.keys(doc.paths["/api/v1/distributions"].get.responses)).toContain("500");
    expect(Object.keys(doc.paths["/api/v1/distributions/{id}"].get.responses)).toContain("500");
  });

  it("/docs responde 200 con HTML", async () => {
    const res = await app.request("/docs");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
  });
});

describe("cuerpo incompleto", () => {
  it("rechaza un cuerpo sin params con 400 INVALID_REQUEST", async () => {
    const res = await evaluate("normal", { points: 10 });
    expect(res.status).toBe(400);
    expect((await errorOf(res)).details?.[0]?.field).toBe("params");
  });

  it("rechaza un cuerpo sin Content-Type JSON con 400 INVALID_REQUEST", async () => {
    const res = await app.request("/api/v1/distributions/normal/evaluate", {
      method: "POST",
      body: "params",
    });
    expect(res.status).toBe(400);
    expect((await errorOf(res)).code).toBe("INVALID_REQUEST");
  });
});

describe("params en la respuesta", () => {
  it("devuelve los parámetros enviados sin las claves que la distribución no conoce", async () => {
    const body = await (await evaluate("normal", { params: { mu: 1, sigma: 2, pad: "x" } })).json();
    expect(body.params).toEqual({ mu: 1, sigma: 2 });
  });
});
