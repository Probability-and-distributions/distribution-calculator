import type { Point } from "@calc/core";
import { renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useMorph, useTweened } from "./motion.ts";

const a: Point[] = [
  { x: 0, pdf: 0, cdf: 0 },
  { x: 1, pdf: 1, cdf: 1 },
];
const b: Point[] = [
  { x: 0, pdf: 2, cdf: 0 },
  { x: 2, pdf: 3, cdf: 1 },
];

it("sin animar devuelve la serie nueva tal cual", () => {
  const { result, rerender } = renderHook(({ data }) => useMorph(data, false), {
    initialProps: { data: a },
  });
  rerender({ data: b });
  expect(result.current).toBe(b);
});

it("con distinta longitud no mezcla series", () => {
  const { result, rerender } = renderHook(({ data }) => useMorph(data, true), {
    initialProps: { data: a },
  });
  const longer = [...b, { x: 3, pdf: 0, cdf: 1 }];
  rerender({ data: longer });
  expect(result.current).toBe(longer);
});

it("al animar pasa por valores intermedios y termina en el destino", async () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  const seen: number[] = [];
  const { result, rerender } = renderHook(
    ({ to }) => {
      const value = useTweened(to, true);
      seen.push(value[0] ?? 0);
      return value;
    },
    { initialProps: { to: [0] } },
  );
  rerender({ to: [10] });
  await waitFor(() => expect(result.current).toEqual([10]), { timeout: 2000 });
  expect(seen.some((v) => v > 0 && v < 10)).toBe(true);
  vi.unstubAllGlobals();
});

it("con movimiento reducido no anima", () => {
  const { result, rerender } = renderHook(({ to }) => useTweened(to, true), {
    initialProps: { to: [0] },
  });
  const next = [10];
  rerender({ to: next });
  expect(result.current).toBe(next);
});
