import { type Distribution, type DistributionInfo, MAX_POINTS } from "@calc/core";
import { distributions } from "@calc/distributions";
import { OpenAPIHono } from "@hono/zod-openapi";
import { z } from "zod";
import { defaultHook, onError } from "./errors.ts";
import { healthRoute, infoRoute, listRoute } from "./routes.ts";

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
  .onError(onError);

export type AppType = typeof app;
