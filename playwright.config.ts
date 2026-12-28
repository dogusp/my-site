import { defineConfig, devices } from "@playwright/test";

// Runs against the built site as Cloudflare will serve it (npm run build first): wrangler dev, with the
// Worker, and a stand-in for the model, so no test needs an account or costs anything.
export default defineConfig({
  testDir: "tests/e2e",
  // every test opens its own page and shares nothing, so the tests of one file run side by side too
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:4322" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    { command: "node tests/server/model.ts", url: "http://127.0.0.1:4323", reuseExistingServer: false },
    { command: "node tests/server/site.ts", url: "http://localhost:4322", reuseExistingServer: false, gracefulShutdown: { signal: "SIGTERM", timeout: 5000 } },
  ],
});
