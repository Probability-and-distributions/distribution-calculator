import type { AppType } from "@calc/api";
import type {
  DistributionId,
  DistributionInfo,
  ErrorResponse,
  EvaluateRequest,
  EvaluateResponse,
} from "@calc/core";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { hc } from "hono/client";
import { useEffect, useState } from "react";

export const client = hc<AppType>(location.origin);

/** La petición sin points: el front usa los 200 que la API pone por defecto. */
export type EvaluateBody = Omit<EvaluateRequest, "points">;
type Detail = NonNullable<ErrorResponse["error"]["details"]>[number];

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details: Detail[] = [],
  ) {
    super(message);
  }
}

/** params.alpha va al campo alpha. Un detalle sin campo no tiene a dónde ir. */
export function fieldErrors(details: Partial<Detail>[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { field, message } of details) {
    if (field && message) out[field.replace(/^params\./, "")] = message;
  }
  return out;
}

async function read<T>(res: Response): Promise<T> {
  const body = await res.json();
  if (res.ok) return body as T;
  const { error } = body as ErrorResponse;
  throw new ApiError(res.status, error.message, error.details);
}

export function useDistributions() {
  return useQuery({
    queryKey: ["distributions"],
    queryFn: async () => read<DistributionInfo[]>(await client.api.v1.distributions.$get()),
    staleTime: Number.POSITIVE_INFINITY,
  });
}

function useDebounced<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}

/** Espera 120 ms sin cambios antes de pedir. Mientras llega la respuesta, queda la curva anterior. */
export function useEvaluate(id: DistributionId, body: EvaluateBody | null) {
  const request = useDebounced({ id, body }, 120);
  return useQuery<EvaluateResponse, ApiError>({
    queryKey: ["evaluate", request.id, request.body],
    queryFn: async () => {
      const res = await client.api.v1.distributions[":id"].evaluate.$post({
        param: { id: request.id },
        json: request.body ?? { params: {} },
      });
      return read<EvaluateResponse>(res);
    },
    enabled: request.body !== null,
    placeholderData: keepPreviousData,
  });
}
