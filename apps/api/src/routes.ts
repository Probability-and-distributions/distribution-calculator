import {
  distributionIdSchema,
  distributionInfoSchema,
  errorResponseSchema,
  evaluateRequestSchema,
  evaluateResponseSchema,
} from "@calc/core";
import { createRoute } from "@hono/zod-openapi";
import { z } from "zod";

const json = <T extends z.ZodType>(description: string, schema: T) => ({
  description,
  content: { "application/json": { schema } },
});

const idParams = z.object({ id: distributionIdSchema });
const unknownId = json("La distribución no existe", errorResponseSchema);
const failed = json("Falló el cálculo o el servidor", errorResponseSchema);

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
  responses: {
    200: json("Las cuatro distribuciones", z.array(distributionInfoSchema)),
    500: failed,
  },
});

export const infoRoute = createRoute({
  method: "get",
  path: "/api/v1/distributions/{id}",
  request: { params: idParams },
  responses: { 200: json("Una distribución", distributionInfoSchema), 404: unknownId, 500: failed },
});

export const evaluateRoute = createRoute({
  method: "post",
  path: "/api/v1/distributions/{id}/evaluate",
  request: {
    params: idParams,
    body: { required: true, content: { "application/json": { schema: evaluateRequestSchema } } },
  },
  responses: {
    200: json("Serie, estadísticas y, si se pide, una probabilidad", evaluateResponseSchema),
    400: json("La petición o los parámetros no son válidos", errorResponseSchema),
    404: unknownId,
    500: failed,
  },
});
