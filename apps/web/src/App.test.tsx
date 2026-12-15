import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { App } from "./App.tsx";

it("muestra la distribución normal al abrir", () => {
  render(<App />);
  expect(screen.getByText("Normal")).toBeTruthy();
});
