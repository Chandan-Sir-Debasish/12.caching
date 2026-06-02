import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      "/api": "http://localhost:80", // Only used when running dev locally
    },
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
  },
});
