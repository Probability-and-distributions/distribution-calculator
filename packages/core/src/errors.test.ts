import { describe, expect, it } from "vitest";
import { CalculationError, errorCodes } from "./errors.ts";

describe("errores del contrato", () => {
  it("lista los cinco códigos de docs/api.md", () => {
    expect(errorCodes).toEqual([
      "INVALID_REQUEST",
      "INVALID_PARAMS",
      "UNKNOWN_DISTRIBUTION",
      "CALCULATION_ERROR",
      "INTERNAL_ERROR",
    ]);
  });

  it("CalculationError conserva su código y su mensaje", () => {
    const error = new CalculationError("pdf devolvió NaN en x = 1");
    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("CALCULATION_ERROR");
    expect(error.name).toBe("CalculationError");
    expect(error.message).toBe("pdf devolvió NaN en x = 1");
  });
});
