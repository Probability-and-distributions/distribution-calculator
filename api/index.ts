// Vercel corre la API como función. vercel.json reenvía aquí /api/*, /docs, /openapi.json y /health.
import { app } from "@calc/api";
import { handle } from "hono/vercel";

export const GET = handle(app);
export const POST = handle(app);
