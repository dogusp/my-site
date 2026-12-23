import { expect, test } from "@playwright/test";
import { expectAccessible, openApp } from "./helpers";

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
  await expect(term).toContainText("(HEAD -> main, tag: v2.9.0, origin/main, origin/HEAD) Release 2.9.0");
  await term.click();
  await page.keyboard.type("cd sr");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator(`${konsole} .titlebar`)).toContainText("src : bash — Konsole");
  await page.keyboard.type("cat ../palette/my-kde.json");
  await page.keyboard.press("Enter");
  await expect(term).toContainText('"version": "2.9.0"');
  await page.keyboard.type("kate ../README.md");
  await page.keyboard.press("Enter");
  await expect(page.locator(`${kate} .titlebar`)).toContainText("README.md — Kate");
});

test("Dolphin shows the repository and walks into a folder", async ({ page }) => {
  await openApp(page, "Dolphin");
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
  await expectAccessible(page, dolphin);
});

test("Kate opens build.py in my-kde's colours and takes typing", async ({ page }) => {
  await openApp(page, "Kate");
  const win = page.locator(kate);
  await expect(win.locator(".kate-code")).toContainText("import hashlib");
  // `import` in Kate's Keyword colour, the dark blue theme's #c58cff
  await expect(win.locator(".kate-code span", { hasText: /^import$/ }).first()).toHaveCSS("color", "rgb(197, 140, 255)");
  await win.getByRole("textbox", { name: "build.py, editor" }).click();
  await page.keyboard.press("Control+Home");
  await page.keyboard.type("# hi\n");
  await expect(win.locator(".titlebar")).toContainText("build.py * — Kate");
  await expect(win.locator(".kate-status")).toContainText("2:1");
  await expectAccessible(page, kate);
});

test("Dolphin's places go to the folders of the home, and to the trash", async ({ page }) => {
  await openApp(page, "Dolphin");
  const win = page.locator(dolphin);
  const places = win.getByRole("navigation", { name: "Places" });
  await places.getByRole("button", { name: "Documents" }).click();
  await expect(win.locator(".titlebar")).toContainText("Documents — Dolphin");
  await expect(places.getByRole("button", { name: "Documents" })).toHaveAttribute("aria-current", "location");
  await places.getByRole("button", { name: "Trash" }).click();
  await expect(win.getByText("Trash is empty")).toBeVisible();
  // a folder takes the accent (my-kde 2.9.0)
  await places.getByRole("button", { name: "Home" }).click();
  await expect(win.locator(".details-row img").first()).toHaveAttribute("src", /\/icons\/dark\/blue\/folder/);
});

test("the system menu's recent documents open in their apps", async ({ page }) => {
  await openApp(page, "README.md");
  await expect(page.locator(`${kate} .titlebar`)).toContainText("README.md — Kate");
  await openApp(page, "Dogus-Peynirci-CV.pdf");
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "Okular");
});
