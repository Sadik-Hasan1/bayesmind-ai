import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./tests/setup.ts",
  },

  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) {
            return undefined;
          }

          if (
            id.includes("/react/") ||
            id.includes("/react-dom/") ||
            id.includes("/scheduler/")
          ) {
            return "vendor-react";
          }

          if (id.includes("/recharts/") || id.includes("/d3-")) {
            return "vendor-charts";
          }

          if (id.includes("/reactflow/") || id.includes("/@reactflow/")) {
            return "vendor-flow";
          }

          if (id.includes("/lucide-react/")) {
            return "vendor-icons";
          }

          // Let Rollup handle all remaining dependencies.
          return undefined;
        },
      },
    },
  },
});
