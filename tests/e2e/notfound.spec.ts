import { expect, test } from "@playwright/test";
import { expectAccessible } from "./helpers";

for (const javaScriptEnabled of [true, false]) {
  test(`an unknown address gets the 404 page, ${javaScriptEnabled ? "with" : "without"} JavaScript`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    const res = await page.goto("/no/such-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "There is no page at this address." })).toBeVisible();
    if (javaScriptEnabled) await expectAccessible(page);
    await page.getByRole("link", { name: /^Climb/ }).click();
    await expect(page).toHaveURL(/\/cv$/);
    await context.close();
  });
}
