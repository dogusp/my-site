import { expect, test } from "@playwright/test";
import { expectAccessible } from "./helpers";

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
  await expect(settings.getByText("My KDE Light Red", { exact: true })).toBeVisible();
  await expect(page.locator("[data-desktop]")).toHaveCSS("--bg0", "#282828");
  await settings.getByRole("button", { name: "Reset" }).click();
  await expect(settings.getByText("My KDE Dark Blue", { exact: true })).toBeVisible();
  await settings.getByRole("radio", { name: "Red" }).click();
  await settings.getByRole("button", { name: "Light" }).click();
  await apply.click();
  await expect(page.locator("[data-desktop]")).toHaveCSS("--bg0", "#e3e3e3");
  await expectAccessible(page);
});

test("my-kde shows its release and the screenshot of the current theme", async ({ page }) => {
  const app = page.locator('.window[aria-label="my-kde"]');
  await expect(app.getByText("v2.9.0, released 23 Dec 2026 · GPL-3.0-or-later")).toBeVisible();
  await expect(app.getByRole("img", { name: "my-kde, dark" })).toBeVisible();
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
  await expectAccessible(page);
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
  await expectAccessible(page);
});
