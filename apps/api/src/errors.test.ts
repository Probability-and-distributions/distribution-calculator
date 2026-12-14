import { CalculationError, errorResponseSchema } from "@calc/core";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { onError, toDetails } from "./errors.ts";

function appThatThrows(err: Error) {
  return new Hono().onError(onError).get("/", () => {
    throw err;
  });
}

describe("onError", () => {
  afterEach(() => vi.restoreAllMocks());

  it("responde 500 CALCULATION_ERROR sin mostrar el detalle interno", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const err = new CalculationError("detalle secreto");
    const res = await appThatThrows(err).request("/");
    const text = await res.text();
    expect(res.status).toBe(500);
    expect(errorResponseSchema.parse(JSON.parse(text)).error.code).toBe("CALCULATION_ERROR");
    expect(text).not.toContain("secreto");
    expect(log).toHaveBeenCalledWith(err);
  });

  it("responde 500 INTERNAL_ERROR con cualquier otra excepción", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await appThatThrows(new Error("detalle secreto")).request("/");
    const text = await res.text();
    expect(res.status).toBe(500);
    expect(JSON.parse(text).error.code).toBe("INTERNAL_ERROR");
    expect(text).not.toContain("secreto");
  });

  it("responde 400 INVALID_REQUEST cuando Hono rechaza el cuerpo", async () => {
    const res = await appThatThrows(new HTTPException(415)).request("/");
    expect(res.status).toBe(400);
    expect((await res.json()).error).toEqual({
      code: "INVALID_REQUEST",
      message: "La petición no es válida.",
    });
  });
});

describe("toDetails", () => {
  it("antepone el prefijo al campo", () => {
    const schema = z.object({ alpha: z.number().int({ error: "alpha debe ser un entero" }) });
    const error = schema.safeParse({ alpha: 2.5 }).error as z.ZodError;
    expect(toDetails(error, "params")).toEqual([
      { field: "params.alpha", message: "alpha debe ser un entero" },
    ]);
  });

  it("usa body cuando el problema está en la raíz", () => {
    const error = z.object({}).safeParse("texto").error as z.ZodError;
    expect(toDetails(error)[0]?.field).toBe("body");
  });
});
