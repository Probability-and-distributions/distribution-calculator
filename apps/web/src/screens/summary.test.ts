import { expect, it } from "vitest";
import { summary } from "./summary.ts";

it("resume la gráfica en texto para lectores de pantalla", () => {
  expect(
    summary(
      "Densidad",
      "Normal",
      [
        ["μ (media)", 0],
        ["σ (desviación estándar)", 1],
      ],
      {
        from: -4,
        to: 4,
      },
    ),
  ).toBe("Densidad normal con μ 0 y σ 1, de -4 a 4");
  expect(summary("Acumulada", "Exponencial", [["λ (tasa)", 0.5]], { from: 0, to: 12 })).toBe(
    "Acumulada exponencial con λ 0.5, de 0 a 12",
  );
});
