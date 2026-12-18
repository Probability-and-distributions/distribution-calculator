import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { useDistributionId } from "./route.ts";

beforeEach(() => history.replaceState(null, "", "/"));

it("lee la distribución de la URL", () => {
  history.replaceState(null, "", "/gamma");
  const { result } = renderHook(() => useDistributionId());
  expect(result.current[0]).toBe("gamma");
});

it("una ruta desconocida o vacía redirige a la normal", () => {
  for (const path of ["/foo", "/"]) {
    history.replaceState(null, "", path);
    const { result } = renderHook(() => useDistributionId());
    expect(result.current[0]).toBe("normal");
    expect(location.pathname).toBe("/normal");
  }
});

it("cambiar de distribución actualiza la URL", () => {
  const { result } = renderHook(() => useDistributionId());
  act(() => result.current[1]("uniform"));
  expect(location.pathname).toBe("/uniform");
  expect(result.current[0]).toBe("uniform");
});

it("el botón atrás actualiza la distribución", () => {
  const { result } = renderHook(() => useDistributionId());
  act(() => {
    history.pushState(null, "", "/exponential");
    dispatchEvent(new PopStateEvent("popstate"));
  });
  expect(result.current[0]).toBe("exponential");
});
