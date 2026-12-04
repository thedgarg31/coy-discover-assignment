import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname) },
  },
  test: {
    include: ["tests/unit/**/*.test.ts", "tests/api/**/*.test.ts", "tests/components/**/*.test.tsx"],
    environment: "node",
    setupFiles: ["tests/setup.ts"],
    // Each file gets its own SQLite DB; files run in separate processes.
    pool: "forks",
    coverage: {
      provider: "v8",
      include: ["lib/**", "app/api/**", "components/**"],
    },
  },
});
