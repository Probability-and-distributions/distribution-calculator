import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

// Los import type se borran al ejecutar. Por eso se importa @calc/core aparte, desde este paquete.
it("Node carga el paquete y resuelve @calc/core sin empaquetador", () => {
  const code = `await import("@calc/core");
const m = await import("./src/index.ts");
console.log(Object.keys(m.distributions).length);`;
  const run = spawnSync(process.execPath, ["--input-type=module", "-e", code], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    encoding: "utf8",
  });
  expect(run.stderr).toBe("");
  expect(run.stdout.trim()).toBe("4");
});
