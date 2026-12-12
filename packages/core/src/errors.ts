export const errorCodes = [
  "INVALID_REQUEST",
  "INVALID_PARAMS",
  "UNKNOWN_DISTRIBUTION",
  "CALCULATION_ERROR",
  "INTERNAL_ERROR",
] as const;

export type ErrorCode = (typeof errorCodes)[number];

// Mensaje para el registro. La API no lo muestra.
export class CalculationError extends Error {
  readonly code = "CALCULATION_ERROR" satisfies ErrorCode;

  constructor(message: string) {
    super(message);
    this.name = "CalculationError";
  }
}
