import AxeBuilder from "@axe-core/playwright";
import { devices, expect, test } from "@playwright/test";

/** The one-page site (D10, D36): phones and visitors without JavaScript read it; the desktop never loads. */
const { defaultBrowserType: _, ...phone } = devices["iPhone 15"];

test.describe("on a phone", () => {
  test.use({ ...phone, colorScheme: "dark" });

  test("shows the page, not the desktop, and downloads none of the desktop's script", async ({ page }) => {
    const scripts: string[] = [];
    page.on("request", (r) => {
      if (r.resourceType() === "script") scripts.push(r.url());
    });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Dogus Peynirci" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "my-kde" })).toBeVisible();
    await expect(page.locator("[data-desktop]")).toHaveCount(0);
    expect(scripts.filter((u) => /Desktop|react|client/.test(u))).toEqual([]);
    // the page scrolls: nothing of the desktop's own rules reaches it
    await page.getByRole("link", { name: "This site's source" }).scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test("switches to light and copies the install block", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await page.getByRole("button", { name: "Switch between dark and light" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-variant", "light");
    await expect(page.getByRole("button", { name: "Light", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("img.shot")).toHaveAttribute("src", "/mykde/screenshots/light-dock.jpg");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole("button", { name: "Copy" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("./install.sh --layout");
  });
});

test.describe("without JavaScript", () => {
  test.use({ ...phone, javaScriptEnabled: false, colorScheme: "light" });

  test("reads the same page, follows the system's colours and hides what needs a script", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "my-kde" })).toBeVisible();
    await expect(page.locator("pre.install")).toContainText("git clone https://github.com/dogusp/my-kde.git");
    await expect(page.getByRole("button", { name: "Switch between dark and light" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Copy" })).toBeHidden();
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(225, 228, 234)");
  });
});

test.describe("on a wide screen with a mouse", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the desktop starts and the page steps aside", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-desktop][data-ready]")).toBeVisible();
    await expect(page.locator(".page")).toBeHidden();
  });
});
