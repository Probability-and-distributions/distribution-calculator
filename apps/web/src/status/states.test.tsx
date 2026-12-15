import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "../App.tsx";
import { evaluation, infoOf, json, withQuery } from "../test-utils.tsx";

let evaluate: () => Promise<Response>;
const fetchMock = vi.fn((input: RequestInfo | URL) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.endsWith("/api/v1/distributions")) {
    return Promise.resolve(
      json((["uniform", "normal", "exponential", "gamma"] as const).map(infoOf)),
    );
  }
  return evaluate();
});

beforeEach(() => {
  history.replaceState(null, "", "/normal");
  evaluate = () => Promise.resolve(json(evaluation("normal")));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const renderApp = () => render(<App />, { wrapper: withQuery() });

it("mientras calcula el LED dice Calculando y las lecturas anteriores se quedan", async () => {
  renderApp();
  expect(await screen.findByText("Listo")).toBeTruthy();
  evaluate = () => new Promise(() => {});
  fireEvent.keyDown(screen.getByRole("slider", { name: "μ (media)" }), { key: "ArrowUp" });
  expect(await screen.findByText("Calculando")).toBeTruthy();
  expect(screen.getByText("1.4142")).toBeTruthy();
});

it("un error 500 muestra el mensaje en la pantalla y Reintentar vuelve a pedir", async () => {
  evaluate = () =>
    Promise.resolve(
      json({ error: { code: "CALCULATION_ERROR", message: "Falló el cálculo." } }, 500),
    );
  renderApp();
  expect(await screen.findByText("Error")).toBeTruthy();
  expect(screen.getByText("Falló el cálculo.")).toBeTruthy();
  evaluate = () => Promise.resolve(json(evaluation("normal")));
  fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  expect(await screen.findByText("Listo")).toBeTruthy();
  expect(screen.queryByText("Falló el cálculo.")).toBeNull();
});

it("sin red explica qué pasó", async () => {
  evaluate = () => Promise.reject(new TypeError("Failed to fetch"));
  renderApp();
  expect(await screen.findByText("No hay conexión con la API.")).toBeTruthy();
});

it("un error 400 coloca cada detalle en su campo", async () => {
  evaluate = () =>
    Promise.resolve(
      json(
        {
          error: {
            code: "INVALID_PARAMS",
            message: "Parámetros inválidos",
            details: [{ field: "params.sigma", message: "sigma fuera de rango" }],
          },
        },
        400,
      ),
    );
  renderApp();
  const message = await screen.findByText("sigma fuera de rango");
  expect(message.id).toBe("sigma-error");
});
