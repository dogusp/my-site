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

const konsole = '.window[aria-label="Konsole"]';
const dolphin = '.window[aria-label="Dolphin"]';
const kate = '.window[aria-label="Kate"]';

test("Konsole opens on the owner's session and runs commands", async ({ page }) => {
  const term = page.locator(`${konsole} .term`);
  await expect(term).toContainText("dogus@fedora:~/my-kde$ ls");
  await expect(term).toContainText("(HEAD -> main, tag: v2.4.5, origin/main, origin/HEAD) Release 2.4.5");
  await term.click();
  await page.keyboard.type("cd sr");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator(`${konsole} .titlebar`)).toContainText("src : bash — Konsole");
  await page.keyboard.type("cat ../palette/my-kde.json");
  await page.keyboard.press("Enter");
  await expect(term).toContainText('"version": "2.4.5"');
  await page.keyboard.type("kate ../README.md");
  await page.keyboard.press("Enter");
  await expect(page.locator(`${kate} .titlebar`)).toContainText("README.md — Kate");
});

test("Dolphin shows the repository and walks into a folder", async ({ page }) => {
  await page.locator('.dock [aria-label="Dolphin"]').click();
  const win = page.locator(dolphin);
  await expect(win.locator(".titlebar")).toContainText("src — Dolphin");
  const left = win.locator(".dolphin-view").first();
  await expect(left.getByRole("row", { name: /install\.sh/ })).toContainText("-rwxr-xr-x");
  await expect(left.locator(".statusbar")).toHaveText(/^\d+ folders, \d+ files \([\d.]+ KiB\)$/);
  await left.getByRole("row", { name: /^\.?docs/ }).first().dblclick();
  await expect(win.locator(".titlebar")).toContainText("docs — Dolphin");
  await win.getByRole("button", { name: "Back" }).click();
  await expect(win.locator(".titlebar")).toContainText("my-kde — Dolphin");
  await win.getByRole("button", { name: "Close Split" }).click();
  await expect(win.locator(".dolphin-view")).toHaveCount(1);
  expect((await axe(page).include(dolphin).analyze()).violations).toEqual([]);
});

test("Kate opens build.py in my-kde's colours and takes typing", async ({ page }) => {
  await page.locator('.dock [aria-label="Kate"]').click();
  const win = page.locator(kate);
  await expect(win.locator(".kate-code")).toContainText("import hashlib");
  // `import` in Kate's Keyword colour, the dark blue theme's #c58cff
  await expect(win.locator(".kate-code span", { hasText: /^import$/ }).first()).toHaveCSS("color", "rgb(197, 140, 255)");
  await win.getByRole("textbox", { name: "build.py, editor" }).click();
  await page.keyboard.press("Control+Home");
  await page.keyboard.type("# hi\n");
  await expect(win.locator(".titlebar")).toContainText("build.py * — Kate");
  await expect(win.locator(".kate-status")).toContainText("2:1");
  expect((await axe(page).include(kate).analyze()).violations).toEqual([]);
});

test("the launcher's recent files and the dock's trash open in the apps", async ({ page }) => {
  await page.locator('.dock [aria-label="Trash"]').click();
  await expect(page.locator(`${dolphin} .titlebar`)).toContainText("Trash — Dolphin");
  await expect(page.locator(dolphin).getByText("Trash is empty")).toBeVisible();
  await page.locator(".dock").getByRole("button", { name: "Application launcher" }).click();
  await page.getByRole("button", { name: /CHANGELOG\.md/ }).click();
  await expect(page.locator(`${kate} .titlebar`)).toContainText("CHANGELOG.md — Kate");
});
