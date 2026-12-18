import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // ADR 0004: en desarrollo Vite reenvía /api a la API, sin CORS.
  server: { proxy: { "/api": "http://localhost:3000" } },
  // globals deja que Testing Library limpie el DOM después de cada prueba.
  test: { environment: "jsdom", globals: true, setupFiles: ["src/test-setup.ts"] },
});
