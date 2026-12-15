import { expect, it } from "vitest";
import { sanitize } from "./sanitize.ts";

it("quita letras, la e de exponente y el signo más", () => {
  expect(sanitize("1e2+a", { negative: true, integer: false })).toBe("12");
});

it("deja un solo punto y cambia la coma por punto", () => {
  expect(sanitize("1,5.3", { negative: true, integer: false })).toBe("1.53");
});

it("acepta el menos solo al inicio y solo si el campo admite negativos", () => {
  expect(sanitize("-1-2", { negative: true, integer: false })).toBe("-12");
  expect(sanitize("-1", { negative: false, integer: false })).toBe("1");
});

it("un entero corta en el punto", () => {
  expect(sanitize("2.5", { negative: false, integer: true })).toBe("2");
});
