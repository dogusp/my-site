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

test("opens on the approved desktop", async ({ page }) => {
  await expect(page.locator(".window")).toHaveCount(3);
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "System Settings");
  await expect(page.locator(".active-app")).toHaveText("System Settings");
});

test("the launcher opens an app and closes", async ({ page }) => {
  await page.getByRole("button", { name: "Application launcher" }).click();
  const launcher = page.getByRole("dialog", { name: "Applications" });
  await expect(launcher).toBeVisible();
  expect((await axe(page).analyze()).violations).toEqual([]);
  await page.getByLabel("Search apps, files, settings").fill("term");
  await page.keyboard.press("Enter");
  await expect(launcher).toBeHidden();
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "Konsole");
});

test("window buttons minimize, maximize and close", async ({ page }) => {
  const settings = page.locator('.window[aria-label="System Settings"]');
  await settings.getByRole("button", { name: "Maximize" }).click();
  await expect(settings).toHaveCSS("left", "52px");
  await expect(settings).toHaveCSS("width", "1388px");
  await settings.getByRole("button", { name: "Restore" }).click();
  await settings.getByRole("button", { name: "Minimize" }).click();
  await expect(settings).toBeHidden();
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "my-kde");
  await page.locator('.window[aria-label="my-kde"]').getByRole("button", { name: "Close" }).click();
  await expect(page.locator('.window[aria-label="my-kde"]')).toHaveCount(0);
});

test("a window moves by its title bar", async ({ page }) => {
  const mykde = page.locator('.window[aria-label="my-kde"]');
  const box = (await mykde.boundingBox())!;
  await page.mouse.move(box.x + 100, box.y + 17);
  await page.mouse.down();
  await page.mouse.move(box.x - 300, box.y + 217, { steps: 5 });
  await page.mouse.up();
  const moved = (await mykde.boundingBox())!;
  expect(moved.x).toBe(box.x - 400);
  expect(moved.y).toBe(box.y + 200);
});

test("Alt+` switches windows (D26)", async ({ page }) => {
  await page.keyboard.down("Alt");
  await page.keyboard.press("Backquote");
  await expect(page.getByRole("listbox", { name: "Windows" })).toBeVisible();
  await page.keyboard.up("Alt");
  await expect(page.getByRole("listbox", { name: "Windows" })).toBeHidden();
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "my-kde");
});

test("the tray switches to light", async ({ page }) => {
  await page.getByRole("button", { name: "Switch to light" }).click();
  await expect(page.locator("[data-desktop]")).toHaveCSS("--bg0", "#d8dce3");
  expect((await axe(page).analyze()).violations).toEqual([]);
});

test("sleep darkens until a move; shut down puts the desktop back", async ({ page }) => {
  await page.getByRole("button", { name: "Application launcher" }).click();
  await page.getByRole("button", { name: "Sleep" }).click();
  await expect(page.locator(".sleep")).toBeVisible();
  await page.waitForTimeout(700);
  await page.mouse.move(400, 400);
  await expect(page.locator(".sleep")).toHaveCount(0);
  await page.locator('.window[aria-label="Konsole"]').getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Application launcher" }).click();
  await page.getByRole("button", { name: "Shut down" }).click();
  await expect(page.locator(".window")).toHaveCount(3);
});

test("the clock opens the month calendar (D32)", async ({ page }) => {
  await page.locator("button.clock").click();
  const cal = page.getByRole("dialog", { name: "Calendar" });
  await expect(cal).toBeVisible();
  await expect(cal.locator('[aria-current="date"]')).toHaveCount(1);
  expect((await axe(page).analyze()).violations).toEqual([]);
  await cal.getByRole("button", { name: "Next month" }).click();
  await cal.getByRole("tab", { name: "Months" }).click();
  await cal.getByRole("button", { name: "Mar" }).click();
  await expect(cal.getByRole("tab", { name: "Days" })).toHaveAttribute("aria-selected", "true");
  await cal.getByRole("button", { name: "Today" }).click();
  await expect(cal.locator('[aria-current="date"]')).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(cal).toBeHidden();
});

test("the tray's overflow shows Notifications, none unread (D32)", async ({ page }) => {
  await page.getByRole("button", { name: "Status and Notifications" }).click();
  const tray = page.getByRole("dialog", { name: "Status and Notifications" });
  await tray.getByRole("button", { name: "Notifications", exact: true }).click();
  await expect(tray.getByText("No unread notifications")).toBeVisible();
  const dnd = tray.getByRole("switch", { name: "Do not disturb" });
  await dnd.click();
  await expect(dnd).toHaveAttribute("aria-checked", "true");
  expect((await axe(page).analyze()).violations).toEqual([]);
  await tray.getByRole("button", { name: "Back" }).click();
  await expect(tray.getByRole("heading", { name: "Status and Notifications" })).toBeVisible();
  await page.mouse.click(300, 700);
  await expect(tray).toBeHidden();
});

test("Lock: the time at rest, then any password unlocks (D33)", async ({ page }) => {
  await page.getByRole("button", { name: "Application launcher" }).click();
  await page.getByRole("button", { name: "Lock" }).click();
  const lock = page.getByRole("dialog", { name: "Locked" });
  await expect(lock.locator(".lock-time")).toHaveText(/^\d\d:\d\d$/);
  await page.keyboard.press("Space");
  await expect(lock.getByText("Dogus Peynirci")).toBeVisible();
  await expect(lock.getByLabel("Password")).toBeFocused();
  expect((await axe(page).analyze()).violations).toEqual([]);
  await lock.getByRole("button", { name: "Sleep" }).click();
  await page.waitForTimeout(700);
  await page.mouse.move(500, 500);
  await expect(lock).toBeVisible();
  await page.mouse.click(700, 300);
  await lock.getByLabel("Password").fill("anything");
  await page.keyboard.press("Enter");
  await expect(lock).toBeHidden();
  await expect(page.locator(".window")).toHaveCount(3);
});
