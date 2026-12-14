import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

// Node carga core y distributions como .ts desde su ruta real, sin empaquetador. Vitest no lo prueba.
it("Node carga el paquete api y responde /health", () => {
  const code = `const { app } = await import("./src/app.ts");
const res = await app.request("/health");
console.log(res.status, await res.text());`;
  const run = spawnSync(process.execPath, ["--input-type=module", "-e", code], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    encoding: "utf8",
  });
  expect(run.stderr).toBe("");
  expect(run.stdout.trim()).toBe('200 {"status":"ok"}');
});
