import { afterEach, expect, it, vi } from "vitest";
import { playClick } from "./sound.ts";

afterEach(() => vi.unstubAllGlobals());

it("sin Web Audio no hace nada y no falla", () => {
  vi.stubGlobal("AudioContext", undefined);
  expect(() => playClick()).not.toThrow();
});

it("con Web Audio arranca y detiene un tono corto", () => {
  const param = () => ({
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  });
  const osc = {
    type: "",
    frequency: param(),
    connect: vi.fn((n) => n),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = { gain: param(), connect: vi.fn((n) => n) };
  vi.stubGlobal(
    "AudioContext",
    class {
      currentTime = 0;
      state = "running";
      destination = {};
      createOscillator = () => osc;
      createGain = () => gain;
      resume = vi.fn();
    },
  );
  playClick();
  // Programado un poco adelante: si cae en el pasado por la latencia, el navegador lo omite.
  const start = osc.start.mock.calls[0]?.[0] ?? 0;
  expect(start).toBeGreaterThan(0);
  expect(osc.stop.mock.calls[0]?.[0] - start).toBeLessThan(0.2);
});
