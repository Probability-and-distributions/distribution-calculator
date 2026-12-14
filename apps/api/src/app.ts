import { OpenAPIHono } from "@hono/zod-openapi";
import { onError } from "./errors.ts";
import { healthRoute } from "./routes.ts";

export const app = new OpenAPIHono()
  .openapi(healthRoute, (c) => c.json({ status: "ok" as const }, 200))
  .onError(onError);

export type AppType = typeof app;
