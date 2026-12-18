import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { IntervalFields } from "./IntervalFields.tsx";
import { hasPercentile, PercentileField } from "./PercentileField.tsx";

const type = (name: string, value: string) =>
  fireEvent.change(screen.getByRole("textbox", { name }), { target: { value } });

it("el intervalo se envía con uno o dos extremos", () => {
  const onChange = vi.fn();
  render(<IntervalFields onChange={onChange} />);
  type("Desde", "1");
  expect(onChange).toHaveBeenLastCalledWith({ from: 1 });
  type("Hasta", "2");
  expect(onChange).toHaveBeenLastCalledWith({ from: 1, to: 2 });
  type("Desde", "");
  type("Hasta", "");
  expect(onChange).toHaveBeenLastCalledWith(undefined);
});

it("desde mayor que hasta muestra un mensaje y no se envía", () => {
  const onChange = vi.fn();
  render(<IntervalFields onChange={onChange} />);
  type("Hasta", "1");
  type("Desde", "2");
  expect(screen.getByText("Desde debe ser menor que hasta")).toBeTruthy();
  expect(onChange).not.toHaveBeenCalledWith({ from: 2, to: 1 });
});

it("solo la normal y la exponencial ofrecen percentil", () => {
  expect(hasPercentile("normal")).toBe(true);
  expect(hasPercentile("exponential")).toBe(true);
  expect(hasPercentile("uniform")).toBe(false);
  expect(hasPercentile("gamma")).toBe(false);
});

it("el percentil acepta valores entre 0 y 100 sin los extremos", () => {
  const onChange = vi.fn();
  render(<PercentileField onChange={onChange} />);
  type("Percentil", "90");
  expect(onChange).toHaveBeenLastCalledWith(90);
  type("Percentil", "100");
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(onChange).toHaveBeenCalledTimes(1);
});

it("el percentil muestra el error que manda la API", () => {
  render(
    <PercentileField onChange={vi.fn()} serverError="Esta distribución no ofrece percentil." />,
  );
  expect(screen.getByRole("alert").textContent).toBe("Esta distribución no ofrece percentil.");
});

it("el intervalo admite negativos y el percentil no, y ninguno admite letras", () => {
  render(<IntervalFields onChange={vi.fn()} />);
  render(<PercentileField onChange={vi.fn()} />);
  type("Desde", "-1.5x");
  expect((screen.getByRole("textbox", { name: "Desde" }) as HTMLInputElement).value).toBe("-1.5");
  type("Percentil", "-9a0");
  expect((screen.getByRole("textbox", { name: "Percentil" }) as HTMLInputElement).value).toBe("90");
});
