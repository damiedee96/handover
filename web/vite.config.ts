import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "stellar-sdk",
              test: /node_modules[\\/]@stellar[\\/](stellar-sdk|js-xdr)[\\/]/,
              minSize: 20 * 1024,
              maxSize: 1024 * 1024,
              priority: 10,
              includeDependenciesRecursively: true,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});
