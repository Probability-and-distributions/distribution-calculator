import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

// .mjs para no necesitar @types/node. Vitest acepta imports .js que Node rechaza.
it("Node carga el paquete sin empaquetador", () => {
  const entry = new URL("./index.ts", import.meta.url).href;
  const run = spawnSync(process.execPath, ["-e", `await import(${JSON.stringify(entry)})`], {
    encoding: "utf8",
  });
  expect(run.stderr).toBe("");
  expect(run.status).toBe(0);
});
