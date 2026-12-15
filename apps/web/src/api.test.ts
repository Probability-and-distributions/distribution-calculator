import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { fieldErrors, useEvaluate } from "./api.ts";
import { evaluation, json, withQuery } from "./test-utils.tsx";

afterEach(() => vi.unstubAllGlobals());

it("coloca cada detalle en su campo y quita el prefijo params", () => {
  expect(
    fieldErrors([
      { field: "params.alpha", message: "m" },
      { field: "percentile", message: "p" },
      { message: "sin campo" },
    ]),
  ).toEqual({ alpha: "m", percentile: "p" });
});

it("sin cuerpo no pide nada", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  renderHook(() => useEvaluate("normal", null), { wrapper: withQuery() });
  await new Promise((r) => setTimeout(r, 200));
  expect(fetch).not.toHaveBeenCalled();
});

it("una respuesta vieja no reemplaza a la de la distribución nueva", async () => {
  const pending: Record<string, (r: Response) => void> = {};
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL) => {
      const id = String(input instanceof Request ? input.url : input).split("/")[6] ?? "";
      return new Promise<Response>((resolve) => {
        pending[id] = resolve;
      });
    }),
  );
  const body = { params: { alpha: 2, theta: 1 } };
  const { result, rerender } = renderHook(({ id }) => useEvaluate(id, body), {
    wrapper: withQuery(),
    initialProps: { id: "normal" as "normal" | "gamma" },
  });
  await waitFor(() => expect(pending.normal).toBeDefined());
  rerender({ id: "gamma" });
  await waitFor(() => expect(pending.gamma).toBeDefined());
  pending.gamma?.(json(evaluation("gamma")));
  await waitFor(() => expect(result.current.data?.id).toBe("gamma"));
  pending.normal?.(json(evaluation("normal")));
  await new Promise((r) => setTimeout(r, 50));
  expect(result.current.data?.id).toBe("gamma");
});
