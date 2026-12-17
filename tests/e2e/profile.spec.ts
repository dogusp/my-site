import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** The owner on the desktop (D39 to D42): Welcome Center, the card, the CV in Okular, links in Firefox. */

async function axe(page: Page) {
  const r = await new AxeBuilder({ page })
    .exclude(".term")
    .exclude(".kate-code")
    .exclude(".kate-gutter")
    .exclude(".cv")
    .analyze();
  expect(r.violations).toEqual([]);
}

async function desktop(page: Page) {
  await page.goto("/");
  await expect(page.locator("[data-desktop][data-ready]")).toBeVisible();
}

test.describe("first visit", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("Welcome Center opens in front, once (D39)", async ({ page }) => {
    await desktop(page);
    const welcome = page.getByRole("region", { name: "Welcome Center" });
    await expect(welcome).toBeVisible();
    await expect(welcome.getByRole("heading", { name: "Dogus Peynirci" })).toBeVisible();
    await expect(welcome).toContainText("CTO and co-founder of EasyContact AI");
    await axe(page);
    await welcome.getByRole("button", { name: "Next" }).click();
    await expect(welcome.getByRole("heading", { name: "My Projects" })).toBeVisible();
    await welcome.getByRole("button", { name: "Next" }).click();
    await expect(welcome.getByRole("heading", { name: "This Desktop" })).toBeVisible();
    await welcome.getByRole("button", { name: "Finish" }).click();
    await expect(welcome).toBeHidden();
    await page.reload();
    await expect(page.locator("[data-desktop][data-ready]")).toBeVisible();
    await expect(page.getByRole("region", { name: "Welcome Center" })).toBeHidden();
  });
});

test.describe("later visits", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the card's CV opens in Okular, which saves the PDF (D40, D41)", async ({ page, request }) => {
    await desktop(page);
    const card = page.getByRole("region", { name: "About Dogus Peynirci" });
    await expect(card).toContainText("In IT since 2009");
    await card.getByRole("button", { name: "CV" }).click();
    const okular = page.getByRole("region", { name: "Okular" });
    await expect(okular.getByRole("article", { name: "Dogus Peynirci, CV" })).toBeVisible();
    await expect(okular).toContainText("DevSecOps Manager");
    await axe(page);
    await okular.getByRole("menuitem", { name: "File" }).click();
    const save = okular.getByRole("menuitem", { name: /Save As/ });
    await expect(save).toHaveAttribute("href", "/Dogus-Peynirci-CV.pdf");
    const pdf = await request.get("/Dogus-Peynirci-CV.pdf");
    expect(pdf.ok()).toBe(true);
    expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });

  test("LinkedIn opens in a new tab; typed into Firefox, it gets Firefox's own page (D42, D43)", async ({ page, context }) => {
    await context.route("https://www.linkedin.com/**", (r) => r.fulfill({ body: "linkedin" }));
    await desktop(page);
    const link = page.getByRole("region", { name: "About Dogus Peynirci" }).getByRole("link", { name: "LinkedIn" });
    await expect(link).toHaveAttribute("target", "_blank");
    const tab = page.waitForEvent("popup");
    await link.click();
    expect((await tab).url()).toContain("linkedin.com/in/");
    await expect(page.getByRole("region", { name: "Firefox" })).toHaveCount(0);

    await page.getByRole("region", { name: "About Dogus Peynirci" }).getByRole("button", { name: "GitHub" }).click();
    const firefox = page.getByRole("region", { name: "Firefox" });
    const address = firefox.getByRole("textbox", { name: "Address" });
    await address.fill("www.linkedin.com/in/someone");
    await address.press("Enter");
    await expect(firefox.getByRole("alert")).toContainText("www.linkedin.com will not allow Firefox");
    await axe(page);
    const popup = page.waitForEvent("popup");
    await firefox.getByRole("button", { name: "Open Site in New Window" }).click();
    expect((await popup).url()).toContain("linkedin.com/in/someone");
  });

  test("Firefox shows this site's own pages, without a desktop in the desktop", async ({ page }) => {
    await desktop(page);
    await page.getByRole("region", { name: "About Dogus Peynirci" }).getByRole("button", { name: "GitHub" }).click();
    const firefox = page.getByRole("region", { name: "Firefox" });
    const address = firefox.getByRole("textbox", { name: "Address" });
    await address.fill("doguspeynirci.com");
    await address.press("Enter");
    const frame = page.frameLocator(".firefox-page iframe");
    await expect(frame.getByRole("heading", { name: "Dogus Peynirci", level: 1 })).toBeVisible();
    await expect(frame.locator("[data-desktop]")).toHaveCount(0);
    await expect(firefox.getByText("Dogus Peynirci", { exact: true })).toBeVisible();
    await firefox.getByRole("button", { name: "Back" }).click();
    await expect(address).toHaveValue("https://github.com/dogusp");
  });
});
