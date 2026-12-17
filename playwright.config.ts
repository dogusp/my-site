import { defineConfig, devices } from "@playwright/test";

// Runs against the built site, as it will be served (npm run build first). --ignore-lock keeps
// astro preview in the foreground: Astro 7 sends it to the background when an AI agent runs it.
export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:4321" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: { command: "npm run preview -- --ignore-lock", url: "http://localhost:4321", reuseExistingServer: !process.env.CI },
});
