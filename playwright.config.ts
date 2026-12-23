import { defineConfig, devices } from "@playwright/test";

// Runs against the built site, as it will be served (npm run build first). --ignore-lock keeps
// astro preview in the foreground: Astro 7 sends it to the background when an AI agent runs it.
export default defineConfig({
  testDir: "tests/e2e",
  // every test opens its own page and shares nothing, so the tests of one file run side by side too
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
  // Welcome Center opens on a first visit only (D39): the tests start as a returning visitor, and the
  // ones about the first visit start without storage
  use: {
    baseURL: "http://localhost:4322",
    storageState: {
      cookies: [],
      origins: [{ origin: "http://localhost:4322", localStorage: [{ name: "my-site:welcomed", value: "1" }] }],
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: { command: "npm run preview -- --ignore-lock --port 4322", url: "http://localhost:4322", reuseExistingServer: !process.env.CI },
});
