import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** An unknown address (the approved S9 board): Konsole says what bash would, and the way home. */
for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`an unknown address gets the 404 page at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const res = await page.goto("/no/such-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "There is no page at this address." })).toBeVisible();
    await expect(page.locator("pre")).toContainText("cd /no/such-page");
    await expect(page.locator("pre")).toContainText("bash: cd: /no/such-page: No such file or directory");
    await expect(page.locator("[data-desktop]")).toHaveCount(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole("link", { name: "Go to doguspeynirci.com" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
}

test("the 404 page says it plainly without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/no/such-page");
  await expect(page.locator("pre")).toContainText("bash: cd: No such file or directory");
  await context.close();
});
