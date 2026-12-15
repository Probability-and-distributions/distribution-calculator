import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "./App.tsx";
import { evaluation, infoOf, json, withQuery } from "./test-utils.tsx";

const fetchMock = vi.fn((input: RequestInfo | URL) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.endsWith("/api/v1/distributions")) {
    return Promise.resolve(
      json((["uniform", "normal", "exponential", "gamma"] as const).map(infoOf)),
    );
  }
  return Promise.resolve(json(evaluation(url.split("/")[6] ?? "")));
});
const evaluateCalls = () =>
  fetchMock.mock.calls.filter(([input]) =>
    String(input instanceof Request ? input.url : input).endsWith("/evaluate"),
  ).length;

beforeEach(() => {
  history.replaceState(null, "", "/normal");
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const renderApp = () => render(<App />, { wrapper: withQuery() });

it("muestra la distribución normal al abrir", () => {
  renderApp();
  expect(screen.getByRole("heading", { name: "Normal" })).toBeTruthy();
});

it("con un parámetro inválido muestra el mensaje del esquema y no llama a la API", async () => {
  renderApp();
  await waitFor(() => expect(evaluateCalls()).toBe(1));
  fireEvent.change(await screen.findByRole("spinbutton", { name: "σ (desviación estándar)" }), {
    target: { value: "0" },
  });
  expect(await screen.findByText("sigma debe ser mayor que 0")).toBeTruthy();
  await new Promise((r) => setTimeout(r, 300));
  expect(evaluateCalls()).toBe(1);
});

it("girar una perilla pide la distribución con el valor nuevo", async () => {
  renderApp();
  await waitFor(() => expect(evaluateCalls()).toBe(1));
  fireEvent.keyDown(await screen.findByRole("slider", { name: "σ (desviación estándar)" }), {
    key: "ArrowUp",
  });
  await waitFor(() => expect(evaluateCalls()).toBe(2));
});

it("la gamma no muestra el campo del percentil", async () => {
  history.replaceState(null, "", "/gamma");
  renderApp();
  await screen.findByRole("spinbutton", { name: "α (forma)" });
  expect(screen.queryByRole("spinbutton", { name: "Percentil" })).toBeNull();
});

it("la normal muestra el campo del percentil", async () => {
  renderApp();
  expect(await screen.findByRole("spinbutton", { name: "Percentil" })).toBeTruthy();
});
