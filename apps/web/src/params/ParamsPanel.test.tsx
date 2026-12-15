import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { infoOf } from "../test-utils.tsx";
import { ParamsPanel } from "./ParamsPanel.tsx";

const setup = (id: "normal" | "uniform" | "gamma", serverErrors = {}) => {
  const onValid = vi.fn();
  render(<ParamsPanel info={infoOf(id)} serverErrors={serverErrors} onValid={onValid} />);
  return onValid;
};
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByRole("textbox", { name: label }), { target: { value } });

it("cada etiqueta sale del title del esquema y empieza con valores válidos", async () => {
  const onValid = setup("normal");
  expect(screen.getByRole("textbox", { name: "μ (media)" })).toBeTruthy();
  expect(screen.getByRole("slider", { name: "σ (desviación estándar)" })).toBeTruthy();
  await waitFor(() => expect(onValid).toHaveBeenCalledWith({ mu: 0, sigma: 1 }, false));
});

it("un valor inválido muestra el mensaje del esquema y no se envía", async () => {
  const onValid = setup("normal");
  await waitFor(() => expect(onValid).toHaveBeenCalledTimes(1));
  type("σ (desviación estándar)", "0");
  expect(await screen.findByText("sigma debe ser mayor que 0")).toBeTruthy();
  expect(onValid).toHaveBeenCalledTimes(1);
});

it("un campo vacío o a medio escribir no se envía", async () => {
  const onValid = setup("normal");
  await waitFor(() => expect(onValid).toHaveBeenCalledTimes(1));
  type("μ (media)", "");
  expect(await screen.findByText("mu debe ser un número")).toBeTruthy();
  expect(onValid).toHaveBeenCalledTimes(1);
});

it("en la uniforme, el error de a contra b aparece en el campo que se movió", async () => {
  setup("uniform");
  type("a (extremo izquierdo)", "1");
  const message = await screen.findByText("b debe ser mayor que a");
  expect(message.id).toBe("a-error");
});

it("un error de la API aparece bajo su campo", () => {
  setup("gamma", { alpha: "alpha debe ser menor o igual a 700" });
  const message = screen.getByText("alpha debe ser menor o igual a 700");
  expect(message.id).toBe("alpha-error");
});

it("la perilla de α tiene límites y la de θ no", () => {
  setup("gamma");
  const alpha = screen.getByRole("slider", { name: "α (forma)" });
  expect(alpha.getAttribute("aria-valuemax")).toBe("700");
  expect(screen.getByRole("slider", { name: "θ (escala)" }).getAttribute("aria-valuemax")).toBe(
    null,
  );
});

it("girar una perilla envía los parámetros nuevos", async () => {
  const onValid = setup("gamma");
  await waitFor(() => expect(onValid).toHaveBeenCalledTimes(1));
  fireEvent.keyDown(screen.getByRole("slider", { name: "θ (escala)" }), { key: "ArrowUp" });
  await waitFor(() => expect(onValid).toHaveBeenLastCalledWith({ alpha: 2, theta: 1.1 }, false));
});

it("no vuelve a enviar si el valor no cambió", async () => {
  const onValid = setup("gamma");
  await waitFor(() => expect(onValid).toHaveBeenCalledTimes(1));
  const alpha = screen.getByRole("slider", { name: "α (forma)" });
  fireEvent.keyDown(alpha, { key: "End" });
  await waitFor(() => expect(onValid).toHaveBeenCalledTimes(2));
  fireEvent.keyDown(alpha, { key: "ArrowUp" });
  fireEvent.keyDown(alpha, { key: "End" });
  await new Promise((r) => setTimeout(r, 50));
  expect(onValid).toHaveBeenCalledTimes(2);
});

it("los campos descartan letras y el menos donde el esquema no admite negativos", () => {
  setup("normal");
  const mu = screen.getByRole("textbox", { name: "μ (media)" }) as HTMLInputElement;
  const sigma = screen.getByRole("textbox", {
    name: "σ (desviación estándar)",
  }) as HTMLInputElement;
  type("μ (media)", "-1e2a");
  expect(mu.value).toBe("-12");
  type("σ (desviación estándar)", "-2");
  expect(sigma.value).toBe("2");
});

it("α solo acepta enteros", () => {
  setup("gamma");
  type("α (forma)", "3.5");
  expect((screen.getByRole("textbox", { name: "α (forma)" }) as HTMLInputElement).value).toBe("3");
});
