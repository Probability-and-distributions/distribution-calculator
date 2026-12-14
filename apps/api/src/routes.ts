import { distributionIdSchema, distributionInfoSchema, errorResponseSchema } from "@calc/core";
import { createRoute } from "@hono/zod-openapi";
import { z } from "zod";

const json = <T extends z.ZodType>(description: string, schema: T) => ({
  description,
  content: { "application/json": { schema } },
});

const idParams = z.object({ id: distributionIdSchema });
const unknownId = json("La distribución no existe", errorResponseSchema);

export const healthRoute = createRoute({
  method: "get",
  path: "/health",
  responses: {
    200: json("El servidor funciona", z.object({ status: z.literal("ok") })),
  },
});

export const listRoute = createRoute({
  method: "get",
  path: "/api/v1/distributions",
  responses: { 200: json("Las cuatro distribuciones", z.array(distributionInfoSchema)) },
});

export const infoRoute = createRoute({
  method: "get",
  path: "/api/v1/distributions/{id}",
  request: { params: idParams },
  responses: { 200: json("Una distribución", distributionInfoSchema), 404: unknownId },
});
