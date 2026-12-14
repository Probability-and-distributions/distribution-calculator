import { CalculationError, type ErrorCode, type ErrorResponse } from "@calc/core";
import type { OpenAPIHonoOptions } from "@hono/zod-openapi";
import type { Context, Env } from "hono";
import { HTTPException } from "hono/http-exception";
import type { ZodError } from "zod";

type Details = NonNullable<ErrorResponse["error"]["details"]>;

const messages: Record<ErrorCode, string> = {
  INVALID_REQUEST: "La petición no es válida.",
  INVALID_PARAMS: "Los parámetros no son válidos.",
  UNKNOWN_DISTRIBUTION: "La distribución no existe.",
  CALCULATION_ERROR: "No se pudo calcular la distribución.",
  INTERNAL_ERROR: "Ocurrió un error interno.",
};

export function errorJson(c: Context, status: 400 | 404 | 500, code: ErrorCode, details?: Details) {
  const body: ErrorResponse = {
    error: { code, message: messages[code], ...(details && { details }) },
  };
  return c.json(body, status);
}

export function toDetails(error: ZodError, prefix?: string): Details {
  return error.issues.map((issue) => ({
    field: [prefix, ...issue.path].filter((p) => p !== undefined).join(".") || "body",
    message: issue.message,
  }));
}

export function onError(err: Error, c: Context) {
  if (err instanceof HTTPException && err.status < 500) return errorJson(c, 400, "INVALID_REQUEST");
  console.error(err);
  return errorJson(
    c,
    500,
    err instanceof CalculationError ? "CALCULATION_ERROR" : "INTERNAL_ERROR",
  );
}

// El validador respondería 400 con un id desconocido. El contrato pide 404.
export const defaultHook: NonNullable<OpenAPIHonoOptions<Env>["defaultHook"]> = (result, c) => {
  if (result.success) return;
  if (result.target === "param") return errorJson(c, 404, "UNKNOWN_DISTRIBUTION");
  return errorJson(c, 400, "INVALID_REQUEST", toDetails(result.error));
};
