export const errorCodes = [
  "INVALID_REQUEST",
  "INVALID_PARAMS",
  "UNKNOWN_DISTRIBUTION",
  "CALCULATION_ERROR",
  "INTERNAL_ERROR",
] as const;

export type ErrorCode = (typeof errorCodes)[number];

// El mensaje va al registro del servidor. La API nunca lo muestra a quien llama.
export class CalculationError extends Error {
  readonly code = "CALCULATION_ERROR" satisfies ErrorCode;

  constructor(message: string) {
    super(message);
    this.name = "CalculationError";
  }
}
