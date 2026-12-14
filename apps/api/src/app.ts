import { type Distribution, type DistributionInfo, MAX_POINTS, series, stats } from "@calc/core";
import { distributions } from "@calc/distributions";
import { OpenAPIHono } from "@hono/zod-openapi";
import { z } from "zod";
import { defaultHook, errorJson, onError, toDetails } from "./errors.ts";
import { evaluateRoute, healthRoute, infoRoute, listRoute } from "./routes.ts";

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
    const { params, points, range } = c.req.valid("json");
    const dist: Distribution = distributions[id];
    const parsed = dist.paramsSchema.safeParse(params);
    if (!parsed.success) {
      return errorJson(c, 400, "INVALID_PARAMS", toDetails(parsed.error, "params"));
    }
    const p = parsed.data;
    const r = range ?? dist.defaultRange(p);
    return c.json(
      { id, params: params, stats: stats(dist, p), range: r, series: series(dist, p, r, points) },
      200,
    );
  })
  .onError(onError);

export type AppType = typeof app;
