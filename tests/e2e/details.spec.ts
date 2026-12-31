import { expect, type Page, test } from "@playwright/test";
import { PROJECTS } from "../../src/content/projects";
import { expectAccessible } from "./helpers";

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator(".site[data-ready]")).toBeVisible();
};
/** The tests say what GitHub answers, so that no push to a project can change their outcome. */
const github = (page: Page, body: object = {}) => page.route("**/api/docs/*", (r) => r.fulfill({ json: body }));

test("Build leads to every project's page, and back", async ({ page }) => {
  await github(page);
  await open(page, "/projects");
  for (const p of PROJECTS) {
    await page.getByRole("group", { name: "Choose a project" }).getByRole("button", { name: new RegExp(`^${p.name}`) }).click();
    await page.getByRole("link", { name: `Details of ${p.name}` }).click();
    await expect(page).toHaveURL(new RegExp(`/projects/${p.repo}$`));
    await expect(page).toHaveTitle(`${p.name} — Dogus Peynirci`);
    await expect(page.getByRole("heading", { name: p.name, level: 1 })).toBeVisible();
    await expect(page.locator(".about")).toBeVisible();
    await page.getByRole("link", { name: "All projects" }).click();
    // and back to the same project
    await expect(page).toHaveURL(new RegExp(`/projects#${p.repo}$`));
    await expect(page.getByRole("article", { name: p.name })).toBeVisible();
  }
  await page.goBack();
  await expect(page.getByRole("heading", { name: PROJECTS.at(-1)!.name, level: 1 })).toBeVisible();
});

for (const p of PROJECTS)
  for (const size of [{ width: 1440, height: 900 }, { width: 1834, height: 1248 }, { width: 390, height: 844 }])
    test(`${p.name} is told on one page at ${size.width}`, async ({ page }) => {
      await github(page);
      await page.setViewportSize(size);
      await open(page, `/projects/${p.repo}`);
      await expect(page.getByRole("tab").or(page.locator(".details nav"))).toHaveCount(0);
      // nothing but a table or code is wider than its place
      expect(await page.locator(".reader").evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
      await expectAccessible(page);
      const last = page.locator(".reader > :last-child");
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport({ ratio: 0.9 });
      if (p.release) {
        await expect(page.getByRole("heading", { name: /^Install/, level: 2 })).toHaveCount(1);
        await expect(page.getByRole("heading", { name: `New in ${p.release.version.slice(1)}`, level: 2 })).toHaveCount(1);
      } else await expect(page.getByRole("list", { name: "Milestones" }).getByRole("listitem")).not.toHaveCount(0);
    });

test("the page starts with the pictures, a press brings the next one, and a project without any shows how far it is", async ({ page }) => {
  await github(page);
  await open(page, "/projects/asya-mail");
  await page.getByRole("button", { name: /picture 1 of 3/ }).click();
  await expect(page.getByRole("button", { name: /picture 2 of 3/ })).toBeVisible();
  await open(page, "/projects/asya-files");
  await expect(page.locator('.progress [data-state="doing"]').first()).toBeVisible();
  await expect(page.locator(".progress > li")).toHaveCount(8);
  // every step's words stay inside its padding, whichever project it is
  for (const p of PROJECTS.filter((x) => !x.release)) {
    await open(page, `/projects/${p.repo}`);
    for (const width of [390, 768, 900, 1024, 1100, 1280, 1366, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const out = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".progress > li")]
          .filter((e) => {
            const words = document.createRange();
            words.selectNodeContents(e);
            const [box, text, pad] = [e.getBoundingClientRect(), words.getBoundingClientRect(), parseFloat(getComputedStyle(e).paddingRight)];
            const widest = Math.max(...[...e.children].map((c) => c.getBoundingClientRect().left + c.scrollWidth));
            return Math.max(text.right, widest) > box.right - pad + 1 || text.bottom > box.bottom;
          })
          .map((e) => e.textContent),
      );
      expect(out, `${p.name} at ${width}`).toEqual([]);
    }
  }
});

test("a link to another part of the README leads to GitHub", async ({ page }) => {
  await github(page, { readme: "# X\n\nThe apps are listed under [Tested apps](#tested-apps)." });
  await open(page, "/projects/asya-kde");
  await expect(page.locator(".reader").getByRole("link", { name: "Tested apps" })).toHaveAttribute("href", "https://github.com/dogusp/asya-kde#tested-apps");
  await expect(page.getByRole("link", { name: "Read the rest on GitHub" })).toHaveAttribute("href", "https://github.com/dogusp/asya-kde#readme");
});

test("a command is copied with one press", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await github(page);
  await open(page, "/projects/asya-kde");
  // the button never lies over the command
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => {
    const line = document.createRange();
    line.selectNodeContents(document.querySelector(".code pre")!);
    const [a, b] = [line.getBoundingClientRect(), document.querySelector(".code button")!.getBoundingClientRect()];
    return a.top >= b.bottom || a.right <= b.left;
  })).toBe(true);
  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("git clone https://github.com/dogusp/asya-kde.git");
});

test("what changed on GitHub shows at once, as text", async ({ page }) => {
  await github(page, { readme: "# X\n\nWritten a minute ago. <img src=x onerror=alert(1)>\n\n## What it does\n\nNew part." });
  await open(page, "/projects/asya-files");
  await expect(page.locator(".reader")).toContainText("Written a minute ago.");
  await expect(page.locator(".reader")).toContainText("New part.");
  await expect(page.locator(".reader img")).toHaveCount(0);
});

test("without GitHub the copy stays; without either, what the site knows", async ({ page }) => {
  await page.route("**/api/docs/*", (r) => r.abort());
  await open(page, "/projects/asya-files");
  await expect(page.locator(".reader")).toContainText("There is no program to run yet.");
  await page.route("**/data/*", (r) => r.abort());
  await page.getByRole("link", { name: "All projects" }).click();
  await page.getByRole("button", { name: /^Asya Terminal/ }).click();
  await page.getByRole("link", { name: "Details of Asya Terminal" }).click();
  await expect(page.locator(".reader")).toContainText("Planning. There is no program to run yet.");
});

test("the Worker reads only the projects' own texts", async ({ request }) => {
  expect((await request.get("/api/docs/other")).status()).toBe(404);
  expect((await request.post("/api/docs/asya-kde")).status()).toBe(405);
  const r = await request.get("/api/docs/asya-kde");
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toBe("application/json");
});

test("the desktop is gone", async ({ request }) => {
  expect((await request.get("/my-kde")).status()).toBe(404);
});

test("without JavaScript a project's page says it all", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/projects");
  await page.getByRole("link", { name: "Details of Asya KDE" }).click();
  await expect(page).toHaveURL(/\/projects\/asya-kde$/);
  for (const name of ["Install and update", `New in ${PROJECTS.find((p) => p.repo === "asya-kde")!.release!.version.slice(1)}`]) await expect(page.getByRole("heading", { name, level: 2 })).toBeVisible();
  await context.close();
});
