import { render, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { Formula } from "./Formula.tsx";
import { formulas } from "./formulas.ts";

it("dibuja la fórmula en LaTeX con KaTeX", async () => {
  const { container } = render(<Formula tex={formulas.normal.pdf} />);
  await waitFor(() => expect(container.querySelector(".katex")).not.toBeNull());
  expect(container.querySelector("annotation")?.textContent).toBe(formulas.normal.pdf);
});

it("cada distribución trae densidad, media y varianza", () => {
  for (const f of Object.values(formulas)) {
    expect(f.pdf && f.mean && f.variance).toBeTruthy();
  }
});
