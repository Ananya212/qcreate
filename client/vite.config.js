import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // For GitHub Pages use VITE_BASE_PATH=/qcreate/ (or your repo name). Leave unset for local dev.
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [
    react(),
    {
      name: "api",
      async configureServer(server) {
        const envPath = path.resolve(__dirname, "../.env");
        try {
          const dotenv = await import("dotenv");
          dotenv.config({ path: envPath });
        } catch (_) {}
        const { default: api } = await import("./api.js");
        server.middlewares.use(api);
      },
    },
  ],
  server: {
    port: 5173,
  },
});
