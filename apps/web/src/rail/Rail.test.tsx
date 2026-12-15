import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Rail } from "./Rail.tsx";

it("marca la distribución actual y solo ella entra con Tab", () => {
  render(<Rail current="gamma" onSelect={() => {}} />);
  const gamma = screen.getByRole("link", { name: "Gamma" });
  expect(gamma.getAttribute("aria-current")).toBe("page");
  expect(gamma.tabIndex).toBe(0);
  expect(screen.getByRole("link", { name: "Normal" }).tabIndex).toBe(-1);
});

it("las flechas cambian de distribución y dan la vuelta", () => {
  const onSelect = vi.fn();
  render(<Rail current="gamma" onSelect={onSelect} />);
  fireEvent.keyDown(screen.getByRole("link", { name: "Gamma" }), { key: "ArrowDown" });
  expect(onSelect).toHaveBeenLastCalledWith("uniform");
  fireEvent.keyDown(screen.getByRole("link", { name: "Gamma" }), { key: "ArrowUp" });
  expect(onSelect).toHaveBeenLastCalledWith("exponential");
});

it("el clic navega sin recargar la página", () => {
  const onSelect = vi.fn();
  render(<Rail current="normal" onSelect={onSelect} />);
  const click = new MouseEvent("click", { bubbles: true, cancelable: true });
  screen.getByRole("link", { name: "Uniforme" }).dispatchEvent(click);
  expect(click.defaultPrevented).toBe(true);
  expect(onSelect).toHaveBeenCalledWith("uniform");
});
