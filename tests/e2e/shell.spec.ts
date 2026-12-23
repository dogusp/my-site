import { expect, test } from "@playwright/test";
import { expectAccessible, openApp } from "./helpers";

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

test("the system menu opens an app from Recent Items, by mouse and by keys (D48)", async ({ page }) => {
  await page.getByRole("button", { name: "System menu" }).click();
  const menu = page.getByRole("menu", { name: "System menu" });
  await menu.getByRole("menuitem", { name: "Recent Items" }).click();
  await expect(menu.getByRole("menuitem")).toHaveCount(21);
  await expectAccessible(page);
  await menu.getByRole("menuitem", { name: "Kate", exact: true }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "Kate");

  // a row under the resting pointer would be the current one
  await page.mouse.move(1200, 700);
  await page.keyboard.press("Alt+F1");
  await expect(menu).toBeVisible();
  // About This Site, System Settings, Overview, Recent Items; its first app is System Settings
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "System Settings");
  await page.keyboard.press("Alt+F1");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("the task bar goes to a window, minimizes and closes it (D48)", async ({ page }) => {
  const bar = page.getByRole("navigation", { name: "Open windows" });
  await expect(bar.getByRole("button")).toHaveCount(3);
  await bar.getByRole("button", { name: "my-kde", exact: true }).click();
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "my-kde");
  await bar.getByRole("button", { name: "my-kde", exact: true }).click();
  await expect(page.locator('.window[aria-label="my-kde"]')).toBeHidden();
  await bar.getByRole("button", { name: "my-kde", exact: true }).click({ button: "right" });
  const menu = page.getByRole("menu", { name: "my-kde" });
  await expectAccessible(page);
  await menu.getByRole("menuitem", { name: "Restore" }).click();
  await expect(page.locator('.window[aria-label="my-kde"]')).toBeVisible();
  await bar.getByRole("button", { name: "my-kde", exact: true }).click({ button: "middle" });
  await expect(bar.getByRole("button")).toHaveCount(2);
});

test("the active app's menus are on the bar and act on it (D51)", async ({ page }) => {
  await openApp(page, "Dolphin");
  const bar = page.getByRole("menubar", { name: "Dolphin menus" });
  await bar.getByRole("menuitem", { name: "File" }).click();
  await expect(page.getByRole("menu", { name: "File" }).getByRole("menuitem", { name: /New Window/ })).toHaveAttribute("aria-disabled", "true");
  await expectAccessible(page);
  // the pointer goes along the bar, and so do the arrows
  await bar.getByRole("menuitem", { name: "Edit" }).hover();
  await expect(page.getByRole("menu", { name: "Edit" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  const view = page.getByRole("menu", { name: "View" });
  await expect(page.getByRole("row", { name: /\.gitignore/ })).toBeVisible();
  await view.getByRole("menuitemcheckbox", { name: /Show Hidden Files/ }).click();
  await expect(view).toBeHidden();
  await expect(page.getByRole("row", { name: /\.gitignore/ })).toHaveCount(0);
  await bar.getByRole("menuitem", { name: "File" }).click();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page.locator('.window[aria-label="Dolphin"]')).toHaveCount(0);
  await expect(page.getByRole("menubar")).toHaveCount(0);
});

test("Alt+W opens Overview: the windows, the desktops, the search (D49)", async ({ page }) => {
  await page.keyboard.press("Alt+w");
  const overview = page.getByRole("dialog", { name: "Overview" });
  await expect(overview.getByLabel("Search windows and apps")).toBeFocused();
  await expect(overview.locator(".overview-window")).toHaveCount(3);
  await expectAccessible(page);
  await overview.getByRole("button", { name: "my-kde", exact: true }).click();
  await expect(overview).toBeHidden();
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "my-kde");

  await page.keyboard.press("Alt+w");
  await page.keyboard.type("konso");
  await expect(overview.locator(".overview-window")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "Konsole");

  await page.keyboard.press("Alt+w");
  await page.keyboard.type("text editor");
  await expect(overview.getByText("No matching windows")).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press("Enter");
  await expect(page.locator(".window.active")).toHaveAttribute("aria-label", "Kate");

  await page.keyboard.press("Alt+w");
  await overview.getByRole("button", { name: "Desktop 2" }).click();
  await expect(overview.locator(".overview-window")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(overview).toBeHidden();
  await expect(page.locator(".window")).toHaveCount(0);
});

test("the Control Center: dark and light, Night Light, brightness, Do Not Disturb (D50)", async ({ page }) => {
  await page.getByRole("button", { name: "Control Center" }).click();
  const cc = page.getByRole("dialog", { name: "Control Center" });
  await cc.getByRole("switch", { name: "Dark" }).click();
  await expect(page.locator("[data-desktop]")).toHaveCSS("--bg0", "#e3e3e3");
  await expectAccessible(page);
  await cc.getByRole("switch", { name: "Night Light" }).click();
  await expect(page.locator(".screen-night")).toHaveCount(1);
  const slider = cc.getByRole("slider", { name: "Display brightness" });
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuetext", "95%");
  await expect(page.locator(".screen-dim")).toHaveCount(1);
  await cc.getByRole("switch", { name: "Do Not Disturb" }).click();
  await page.keyboard.press("Escape");
  await expect(cc).toBeHidden();
  await page.getByRole("button", { name: "Notifications" }).click();
  await expect(page.getByRole("switch", { name: "Do not disturb" })).toHaveAttribute("aria-checked", "true");
});

test("Force Quit asks, then closes the app", async ({ page }) => {
  await page.getByRole("button", { name: "System menu" }).click();
  await page.getByRole("menuitem", { name: "Force Quit…" }).click();
  const fq = page.getByRole("dialog", { name: "Force Quit Applications" });
  await expect(fq.getByRole("button", { name: "Force Quit" })).toBeDisabled();
  await fq.getByRole("option", { name: "Konsole" }).click();
  await fq.getByRole("button", { name: "Force Quit" }).click();
  await expect(fq.getByRole("alert")).toHaveText("Force Konsole to quit? Anything unsaved in it is lost.");
  await expectAccessible(page);
  await fq.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator('.window[aria-label="Konsole"]')).toHaveCount(1);
  await fq.getByRole("button", { name: "Force Quit" }).click();
  await fq.getByRole("button", { name: "Force Quit" }).click();
  await expect(page.locator('.window[aria-label="Konsole"]')).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(fq).toBeHidden();
});

test("window buttons minimize, maximize and close", async ({ page }) => {
  const settings = page.locator('.window[aria-label="System Settings"]');
  await settings.getByRole("button", { name: "Maximize" }).click();
  await expect(settings).toHaveCSS("left", "0px");
  await expect(settings).toHaveCSS("width", "1440px");
  await expect(settings).toHaveCSS("height", "828px");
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

test("sleep darkens until a move; shut down puts the desktop back", async ({ page }) => {
  await page.getByRole("button", { name: "System menu" }).click();
  await page.getByRole("menuitem", { name: "Sleep" }).click();
  await expect(page.locator(".sleep")).toBeVisible();
  await page.waitForTimeout(700);
  await page.mouse.move(400, 400);
  await expect(page.locator(".sleep")).toHaveCount(0);
  await page.locator('.window[aria-label="Konsole"]').getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "System menu" }).click();
  await page.getByRole("menuitem", { name: "Shut Down…" }).click();
  await expect(page.locator(".window")).toHaveCount(3);
});

test("the clock opens the month calendar (D32)", async ({ page }) => {
  await page.locator("button.clock").click();
  const cal = page.getByRole("dialog", { name: "Calendar" });
  await expect(cal).toBeVisible();
  await expect(cal.locator('[aria-current="date"]')).toHaveCount(1);
  await expectAccessible(page);
  await cal.getByRole("button", { name: "Next month" }).click();
  await cal.getByRole("tab", { name: "Months" }).click();
  await cal.getByRole("button", { name: "Mar" }).click();
  await expect(cal.getByRole("tab", { name: "Days" })).toHaveAttribute("aria-selected", "true");
  await cal.getByRole("button", { name: "Today" }).click();
  await expect(cal.locator('[aria-current="date"]')).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(cal).toBeHidden();
});

test("the bell shows notifications, none unread (D32)", async ({ page }) => {
  await page.getByRole("button", { name: "Notifications" }).click();
  const bell = page.getByRole("dialog", { name: "Notifications" });
  await expect(bell.getByText("No unread notifications")).toBeVisible();
  const dnd = bell.getByRole("switch", { name: "Do not disturb" });
  await dnd.click();
  await expect(dnd).toHaveAttribute("aria-checked", "true");
  await expectAccessible(page);
  await page.mouse.click(300, 700);
  await expect(bell).toBeHidden();
});

test("Lock: the time at rest, then any password unlocks (D33)", async ({ page }) => {
  await page.getByRole("button", { name: "System menu" }).click();
  await page.getByRole("menuitem", { name: "Lock Screen" }).click();
  const lock = page.getByRole("dialog", { name: "Locked" });
  await expect(lock.locator(".lock-time")).toHaveText(/^\d\d:\d\d$/);
  await page.keyboard.press("Space");
  await expect(lock.getByText("Dogus Peynirci")).toBeVisible();
  await expect(lock.getByLabel("Password")).toBeFocused();
  await expectAccessible(page);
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
