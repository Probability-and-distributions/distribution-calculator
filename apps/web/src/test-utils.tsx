import type { DistributionId, DistributionInfo } from "@calc/core";
import { distributions } from "@calc/distributions";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { z } from "zod";

/** Un QueryClient nuevo por prueba, sin reintentos, para que no se compartan datos. */
export function withQuery() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export const evaluation = (id: string) => ({
  id,
  params: {},
  stats: { mean: 2, variance: 2, stdDev: Math.SQRT2 },
  range: { from: 0, to: 10 },
  series: [
    { x: 0, pdf: 0, cdf: 0 },
    { x: 10, pdf: 0.1, cdf: 1 },
  ],
});

/** La ficha de una distribución tal como la manda GET /api/v1/distributions. */
export const infoOf = (id: DistributionId): DistributionInfo => {
  const d = distributions[id];
  return {
    id,
    name: d.name,
    support: d.support,
    maxPoints: 1000,
    parameters: z.toJSONSchema(d.paramsSchema),
  };
};
