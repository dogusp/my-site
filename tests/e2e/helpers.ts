import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/**
 * Holds the page to WCAG AA. The terminal's ANSI colours and Kate's syntax and line number colours are my-kde's own,
 * shown as the theme draws them (D30), and so are the calendar's days of the months either side (D38). A colour
 * measured halfway through a fade is no colour of the page, so the fades end first.
 */
export async function expectAccessible(page: Page, within?: string) {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity),
  );
  let axe = new AxeBuilder({ page });
  for (const own of [".term", ".kate-code", ".kate-gutter", ".cal-day.outside", ".cal-pick.outside", ".cv"]) axe = axe.exclude(own);
  if (within) axe = axe.include(within);
  expect((await axe.analyze()).violations).toEqual([]);
}

/** Opens an app the way the site offers a closed one: the system menu, Recent Items. */
export async function openApp(page: Page, name: string) {
  await page.getByRole("button", { name: "System menu" }).click();
  const menu = page.getByRole("menu", { name: "System menu" });
  await menu.getByRole("menuitem", { name: "Recent Items" }).click();
  await menu.getByRole("menuitem", { name, exact: true }).click();
}
