// Arma .vercel/output (Build Output API de Vercel): el front estático y la API en un solo .mjs.
// Vercel compila los .ts a .js pero deja los imports con .ts, así que la API se empaqueta aquí.
import { execSync } from "node:child_process";
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { build } from "vite";

const out = ".vercel/output";
const fn = `${out}/functions/api.func`;
rmSync(out, { recursive: true, force: true });

execSync("pnpm --filter @calc/web build", { stdio: "inherit" });
cpSync("apps/web/dist", `${out}/static`, { recursive: true });

await build({
  configFile: false,
  logLevel: "warn",
  ssr: { noExternal: true },
  build: {
    ssr: "apps/api/src/vercel.mjs",
    outDir: fn,
    rolldownOptions: { output: { entryFileNames: "index.mjs" } },
  },
});

const json = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
json(`${fn}/.vc-config.json`, {
  runtime: "nodejs26.x",
  handler: "index.mjs",
  launcherType: "Nodejs",
  shouldAddHelpers: false,
});
json(`${out}/config.json`, {
  version: 3,
  routes: [
    { src: "^/(api/.*|docs|openapi\\.json|health)$", dest: "/api" },
    { handle: "filesystem" },
    // El front enruta en el navegador: /normal y las demás sirven index.html.
    { src: "/.*", dest: "/index.html" },
  ],
});
