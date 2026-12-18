import { defineConfig } from "vite";

export default defineConfig({
  build: {
    outDir: "../custom_components/scene_library/frontend",
    emptyOutDir: true,
    lib: {
      entry: { "scene-library-panel": "src/panel.ts", "scene-library-card": "src/card.ts" },
      formats: ["es"],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: { output: { chunkFileNames: "chunks/[name]-[hash].js" } },
  },
});
