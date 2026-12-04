import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
// E2E runs against its own SQLite file so it never touches dev.db.
export const E2E_DATABASE_URL = "file:./e2e.db";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1, // tests share one database and reset it between runs
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /(screenshots|mobile)\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 860 } },
    },
    {
      name: "mobile",
      testMatch: /mobile\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "screenshots",
      testMatch: /screenshots\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // Requires `npm run build` first (CI does this). Migrates + seeds the e2e DB.
    command: `npx prisma migrate deploy && npx tsx prisma/seed.ts && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/api/feed`,
    env: { DATABASE_URL: E2E_DATABASE_URL },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
