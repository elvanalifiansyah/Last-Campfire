import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  publicDir: "public",
  server: {
    port: 5173,
    strictPort: false,
    open: true
  },
  build: {
    outDir: "dist",
    assetsInlineLimit: 0
  }
});
