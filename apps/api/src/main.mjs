import { serve } from "@hono/node-server";
import { app } from "./app.ts";

// .mjs para no necesitar @types/node. El puerto 3000 sigue Por confirmar en el ADR 0004.
const port = Number(process.env.PORT ?? 3000);
serve({ fetch: app.fetch, port }, () => console.log(`API en http://localhost:${port}`));
