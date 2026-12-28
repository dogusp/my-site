import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Holds the page to WCAG AA. A colour measured halfway through a fade is no colour of the page, so the fades end first. */
export async function expectAccessible(page: Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity),
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}
