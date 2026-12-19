import { defineConfig, devices } from "@playwright/test";

const testPort = Number.parseInt(process.env.PLAYWRIGHT_PORT ?? "3100", 10);
const testBaseURL = `http://127.0.0.1:${testPort}`;

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: testBaseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: {
    command: "node scripts/dev.mjs",
    url: `${testBaseURL}/api/health`,
    env: {
      AGROOS_PORT: String(testPort),
      DEMO_AUTH_ENABLED: "true",
      NEXT_PUBLIC_APP_URL: testBaseURL,
    },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
