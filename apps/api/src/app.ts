import {
  CalculationError,
  type Distribution,
  type DistributionInfo,
  MAX_POINTS,
  series,
  stats,
} from "@calc/core";
import { distributions } from "@calc/distributions";
import { swaggerUI } from "@hono/swagger-ui";
import { OpenAPIHono } from "@hono/zod-openapi";
import { z } from "zod";
import { defaultHook, errorJson, onError, toDetails } from "./errors.ts";
import { evaluateRoute, healthRoute, infoRoute, listRoute } from "./routes.ts";

// Los esquemas de core no traen mensajes propios para points. Zod los da en español.
z.config(z.locales.es());

const infiniteParams = "Los parámetros dan una media, una varianza o un rango que no son finitos.";
const noPercentile = "Esta distribución no ofrece percentil.";

const info = (d: Distribution): DistributionInfo => ({
  id: d.id,
  name: d.name,
  support: d.support,
  maxPoints: MAX_POINTS,
  parameters: z.toJSONSchema(d.paramsSchema),
});

export const app = new OpenAPIHono({ defaultHook })
  .openapi(healthRoute, (c) => c.json({ status: "ok" as const }, 200))
  .openapi(listRoute, (c) => c.json(Object.values(distributions).map(info), 200))
  .openapi(infoRoute, (c) => c.json(info(distributions[c.req.valid("param").id]), 200))
  .openapi(evaluateRoute, (c) => {
    const { id } = c.req.valid("param");
    const { params, points, range, interval, percentile } = c.req.valid("json");
    const dist: Distribution<Record<string, unknown>> = distributions[id];
    if (percentile !== undefined && !dist.quantile) {
      return errorJson(c, 400, "INVALID_REQUEST", [{ field: "percentile", message: noPercentile }]);
    }
    const parsed = dist.paramsSchema.safeParse(params);
    if (!parsed.success) {
      return errorJson(c, 400, "INVALID_PARAMS", toDetails(parsed.error, "params"));
    }
    const p = parsed.data;
    const fallback = dist.defaultRange(p);
    const sizes = [
      dist.mean(p),
      dist.variance(p),
      fallback.from,
      fallback.to,
      fallback.to - fallback.from,
    ];
    if (!sizes.every(Number.isFinite)) {
      return errorJson(c, 400, "INVALID_PARAMS", [{ field: "params", message: infiniteParams }]);
    }
    const r = range ?? fallback;
    // ADR 0011: percentile llega de 0 a 100 y quantile recibe p de 0 a 1.
    const percentileValue =
      percentile === undefined ? undefined : dist.quantile?.(percentile / 100, p);
    if (percentileValue !== undefined && !Number.isFinite(percentileValue)) {
      throw new CalculationError(`${id}: percentil no finito`);
    }
    const body = {
      id,
      params: p,
      stats: stats(dist, p),
      range: r,
      series: series(dist, p, r, points),
      ...(percentileValue !== undefined && { percentileValue }),
    };
    if (!interval) return c.json(body, 200);
    const { from, to } = interval;
    const probability =
      (to === undefined ? 1 : dist.cdf(to, p)) - (from === undefined ? 0 : dist.cdf(from, p));
    if (!Number.isFinite(probability)) throw new CalculationError(`${id}: probabilidad no finita`);
    return c.json({ ...body, probability }, 200);
  })
  .doc31("/openapi.json", {
    openapi: "3.1.0",
    info: { title: "Calculadora de distribuciones", version: "1" },
  })
  .get("/docs", swaggerUI({ url: "/openapi.json" }))
  .onError(onError);

export type AppType = typeof app;
