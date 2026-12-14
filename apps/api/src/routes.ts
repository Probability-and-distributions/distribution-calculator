import { createRoute } from "@hono/zod-openapi";
import { z } from "zod";

export const healthRoute = createRoute({
  method: "get",
  path: "/health",
  responses: {
    200: {
      description: "El servidor funciona",
      content: { "application/json": { schema: z.object({ status: z.literal("ok") }) } },
    },
  },
});
