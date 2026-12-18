import { getRequestListener } from "@hono/node-server";
import { app } from "./app.ts";

// Entrada de la función de Vercel. scripts/build-vercel.mjs la empaqueta con todo lo que importa.
export default getRequestListener(app.fetch);
