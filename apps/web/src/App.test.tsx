import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "./App.tsx";
import { evaluation, infoOf, json, withQuery } from "./test-utils.tsx";

const respond = (input: RequestInfo | URL) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.endsWith("/api/v1/distributions")) {
    return Promise.resolve(
      json((["uniform", "normal", "exponential", "gamma"] as const).map(infoOf)),
    );
  }
  return Promise.resolve(json(evaluation(url.split("/")[6] ?? "")));
};
const fetchMock = vi.fn(respond);
const evaluateCalls = () =>
  fetchMock.mock.calls.filter(([input]) =>
    String(input instanceof Request ? input.url : input).endsWith("/evaluate"),
  ).length;

beforeEach(() => {
  history.replaceState(null, "", "/normal");
  fetchMock.mockClear();
  fetchMock.mockImplementation(respond);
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
  fireEvent.change(await screen.findByRole("textbox", { name: "σ (desviación estándar)" }), {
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
  await screen.findByRole("textbox", { name: "α (forma)" });
  expect(screen.queryByRole("textbox", { name: "Percentil" })).toBeNull();
});

it("la normal muestra el campo del percentil", async () => {
  renderApp();
  expect(await screen.findByRole("textbox", { name: "Percentil" })).toBeTruthy();
});

it("la pieza de probabilidad invita a escribir un intervalo y luego muestra el valor de la API", async () => {
  renderApp();
  const piece = await screen.findByRole("region", { name: "Probabilidad del intervalo" });
  expect(piece.textContent).toContain("Escribe un intervalo");
  fetchMock.mockImplementation((input) =>
    String(input).endsWith("/evaluate")
      ? Promise.resolve(json({ ...evaluation("normal"), probability: 0.6827 }))
      : respond(input),
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Desde" }), { target: { value: "-1" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Hasta" }), { target: { value: "1" } });
  await waitFor(() => expect(piece.textContent).toContain("0.6827"));
  expect(piece.textContent).toContain("P(-1 < X < 1)");
});

it("cada estadístico va en su tarjeta con su fórmula", async () => {
  renderApp();
  const mean = await screen.findByRole("region", { name: "Media" });
  await waitFor(() => expect(mean.querySelector(".katex")).not.toBeNull());
  await waitFor(() => expect(mean.textContent).toMatch(/–?2$/));
});

it("al cambiar de distribución no muestra los números de la anterior mientras llega la nueva", async () => {
  renderApp();
  const mean = await screen.findByRole("region", { name: "Media" });
  await waitFor(() => expect(mean.textContent).toMatch(/2$/));
  let release = () => {};
  fetchMock.mockImplementation((input) =>
    String(input).includes("/gamma/")
      ? new Promise((resolve) => {
          release = () => resolve(json(evaluation("gamma")));
        })
      : respond(input),
  );
  fireEvent.click(screen.getByRole("link", { name: "Gamma" }));
  await waitFor(() =>
    expect(screen.getByRole("region", { name: "Media" }).textContent).toMatch(/–$/),
  );
  await waitFor(() =>
    expect(fetchMock.mock.calls.some(([input]) => String(input).includes("/gamma/"))).toBe(true),
  );
  release();
  await waitFor(() =>
    expect(screen.getByRole("region", { name: "Media" }).textContent).toMatch(/2$/),
  );
});
