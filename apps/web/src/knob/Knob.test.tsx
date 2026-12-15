import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Knob } from "./Knob.tsx";

const setup = (props: { value: number; step: number; min?: number; max?: number }) => {
  const onChange = vi.fn();
  render(<Knob label="σ (desviación estándar)" onChange={onChange} {...props} />);
  return { onChange, knob: screen.getByRole("slider") };
};

it("expone su valor como slider", () => {
  const { knob } = setup({ value: 1.5, step: 0.1 });
  expect(knob.getAttribute("aria-valuenow")).toBe("1.5");
  expect(knob.getAttribute("aria-valuetext")).toBe("σ (desviación estándar) 1.5");
});

it("las flechas suman o restan un paso sin errores de redondeo", () => {
  const { knob, onChange } = setup({ value: 1, step: 0.1 });
  fireEvent.keyDown(knob, { key: "ArrowUp" });
  expect(onChange).toHaveBeenLastCalledWith(1.1, false);
  fireEvent.keyDown(knob, { key: "ArrowLeft" });
  expect(onChange).toHaveBeenLastCalledWith(0.9, false);
});

it("Shift da pasos 10 veces más finos", () => {
  const { knob, onChange } = setup({ value: 1, step: 0.1 });
  fireEvent.keyDown(knob, { key: "ArrowUp", shiftKey: true });
  expect(onChange).toHaveBeenLastCalledWith(1.01, false);
});

it("sin límites no hay tope", () => {
  const { knob, onChange } = setup({ value: -5, step: 0.1 });
  fireEvent.keyDown(knob, { key: "ArrowDown" });
  expect(onChange).toHaveBeenLastCalledWith(-5.1, false);
  fireEvent.keyDown(knob, { key: "Home" });
  expect(onChange).toHaveBeenCalledTimes(1);
});

it("la perilla de α avanza de 1 en 1 entre 1 y 700", () => {
  const low = setup({ value: 1, step: 1, min: 1, max: 700 });
  fireEvent.keyDown(low.knob, { key: "ArrowDown" });
  expect(low.onChange).toHaveBeenLastCalledWith(1, false);
  fireEvent.keyDown(low.knob, { key: "ArrowUp", shiftKey: true });
  expect(low.onChange).toHaveBeenLastCalledWith(2, false);
  fireEvent.keyDown(low.knob, { key: "End" });
  expect(low.onChange).toHaveBeenLastCalledWith(700, false);
});

it("la perilla de α no pasa de 700", () => {
  const { knob, onChange } = setup({ value: 700, step: 1, min: 1, max: 700 });
  fireEvent.keyDown(knob, { key: "ArrowUp" });
  expect(onChange).toHaveBeenLastCalledWith(700, false);
  fireEvent.keyDown(knob, { key: "Home" });
  expect(onChange).toHaveBeenLastCalledWith(1, false);
});
