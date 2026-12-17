import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Axe over the page. The terminal's ANSI colours and Kate's syntax and line number colours are my-kde's own, shown as
 * the theme draws them (D30), and so are the calendar's days of the months either side (D38); every other text on the page is held to WCAG AA.
 */
const axe = (page: Page) => new AxeBuilder({ page }).exclude(".term").exclude(".kate-code").exclude(".kate-gutter").exclude(".cal-day.outside").exclude(".cal-pick.outside");

test.use({ viewport: { width: 1440, height: 900 } });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-desktop][data-ready]")).toBeVisible();
});

test("Global Theme applies a theme only on Apply, and Reset drops the choice", async ({ page }) => {
  const settings = page.locator('.window[aria-label="System Settings"]');
  const apply = settings.getByRole("button", { name: "Apply" });
  await expect(apply).toBeDisabled();
  await settings.getByRole("radio", { name: "Red" }).click();
  await settings.getByRole("button", { name: "Light" }).click();
  await settings.getByRole("switch", { name: "Dock edition" }).click();
  await expect(settings.getByText("My KDE Light Red", { exact: true })).toBeVisible();
  await expect(page.locator("[data-desktop]")).toHaveCSS("--bg0", "#0d0f12");
  await settings.getByRole("button", { name: "Reset" }).click();
  await expect(settings.getByText("My KDE Dark Blue Dock", { exact: true })).toBeVisible();
  await settings.getByRole("radio", { name: "Red" }).click();
  await settings.getByRole("button", { name: "Light" }).click();
  await settings.getByRole("switch", { name: "Dock edition" }).click();
  await apply.click();
  await expect(page.locator("[data-desktop]")).toHaveCSS("--bg0", "#d8dce3");
  await expect(page.locator(".dock")).toHaveCount(0);
  await expect(page.locator(".bar-launcher")).toBeVisible();
  expect((await axe(page).analyze()).violations).toEqual([]);
});

test("my-kde shows its release and the screenshot of the current theme", async ({ page }) => {
  const app = page.locator('.window[aria-label="my-kde"]');
  await expect(app.getByText("v2.4.5, released 17 Dec 2026 · GPL-3.0-or-later")).toBeVisible();
  await expect(app.getByRole("img", { name: "my-kde, dark, with the dock" })).toBeVisible();
  // a link opens in Firefox, as on the desktop it copies (D42); GitHub's API is not asked in a test
  await page.context().route("https://api.github.com/**", (r) => r.fulfill({ status: 403, json: {} }));
  await app.getByRole("button", { name: "Source" }).click();
  await expect(page.getByRole("region", { name: "Firefox" }).getByRole("textbox", { name: "Address" })).toHaveValue(
    "https://github.com/dogusp/my-kde",
  );
});

test("Wallpaper: positioning applies to the desktop; Defaults and Reset (D34)", async ({ page }) => {
  const settings = page.locator('.window[aria-label="System Settings"]');
  await settings.getByRole("button", { name: "Wallpaper" }).click();
  await expect(settings.locator(".titlebar-text")).toHaveText("Wallpaper — System Settings");
  await settings.getByLabel("Positioning:").selectOption("fit");
  await expect(settings.getByRole("radio", { name: "Blur" })).toBeVisible();
  expect((await axe(page).analyze()).violations).toEqual([]);
  await settings.getByRole("button", { name: "Apply" }).click();
  await expect(page.locator(".wallpaper-image")).toHaveCSS("background-size", "contain");
  await settings.getByLabel("Wallpaper type:").selectOption("color");
  await settings.getByRole("button", { name: "Apply" }).click();
  await expect(page.locator(".wallpaper-image")).toHaveCSS("background-color", "rgb(29, 153, 243)");
  await settings.getByRole("button", { name: "Defaults" }).click();
  await settings.getByRole("button", { name: "Apply" }).click();
  await expect(page.locator(".wallpaper-image")).toHaveCSS("background-size", "cover");
});

test("About this site lists the software and the licences (D35)", async ({ page }) => {
  const settings = page.locator('.window[aria-label="System Settings"]');
  await settings.getByRole("button", { name: "About this site" }).click();
  await expect(settings.getByText("my-kde Version:")).toBeVisible();
  await expect(settings.getByRole("link", { name: "https://github.com/dogusp/my-site" })).toBeVisible();
  expect((await axe(page).analyze()).violations).toEqual([]);
});
