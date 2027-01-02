import { PROJECTS } from "../../src/content/projects";
import { PRODUCTS, STEPS } from "../../src/content/cv";
import { expect, type Page, test } from "@playwright/test";
import { PER_MINUTE } from "../../worker/spend";
import { expectAccessible } from "./helpers";

const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 680 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
];
const PAGES = [
  { path: "/", heading: "Hi, I’m Dogus. Ask me anything." },
  { path: "/cv", heading: "Dogus Peynirci" },
  { path: "/projects", heading: "Projects" },
  { path: "/projects/asya-kde", heading: "Asya KDE" },
  { path: "/projects/asya-terminal", heading: "Asya Terminal" },
];
/** Each test is a visitor of its own, or they would share one minute's questions. */
const visitor = (page: Page, ip: string) => page.setExtraHTTPHeaders({ "cf-connecting-ip": ip });
const ask = async (page: Page, q: string) => {
  await page.getByLabel("Your question").fill(q);
  await page.keyboard.press("Enter");
};
/** Opens a page and waits until it answers to clicks. */
const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator(".site[data-ready]")).toBeVisible();
};
/** Opens a page and waits until its entrance is over, for a test that measures where things stand. */
const openAtRest = async (page: Page, path: string) => {
  await open(page, path);
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity));
};
const answers = (page: Page) => page.locator(".answer");

for (const size of SIZES) {
  for (const { path, heading } of PAGES) {
    test(`${path} fits ${size.width}x${size.height} without scrolling and is accessible`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.setViewportSize(size);
      await openAtRest(page, path);
      await expect(page.getByRole("heading", { name: heading, level: 1 })).toHaveCount(1);
      await expectAccessible(page);
      const box = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
      expect(box).toEqual([size.width, size.height]);
      // no element past the screen's edge, where the page would hide it
      const out = await page.evaluate(() =>
        [...document.querySelectorAll(".site a, .site button, .site p, .site h1, .site h2, .site li")]
          .filter((e) => !e.closest(".role, .plain, .sr, .reader") && e.getClientRects().length > 0)
          .filter((e) => {
            const b = e.getBoundingClientRect();
            const card = e.closest(".project")?.getBoundingClientRect();
            return b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.left < -1 || (card && (b.right > card.right + 1 || b.bottom > card.bottom + 1));
          })
          .map((e) => e.textContent),
      );
      expect(out).toEqual([]);
      // no question is taller than its place on the sheet
      const tall = await page.evaluate(() => [...document.querySelectorAll(".question")].filter((q) => [...q.querySelectorAll(".card-q, .card-sub")].some((t) => {
        const [a, b] = [t.getBoundingClientRect(), q.getBoundingClientRect()];
        return a.top < b.top + 4 || a.bottom > b.bottom - 4;
      })).map((q) => q.textContent));
      expect(tall).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test("the pages have addresses: links, the back button and a shared link", async ({ page }) => {
  await open(page, "/");
  // from the keyboard, where a browser draws the focus
  await page.getByRole("link", { name: /^Build/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page).toHaveTitle("Projects — Dogus Peynirci");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page.getByRole("main")).toHaveCSS("outline-style", "none");
  await page.goBack();
  await expect(page.getByRole("heading", { name: /Ask me anything/ })).toBeVisible();
  expect((await page.goto("/cv/"))?.url()).toMatch(/\/cv$/);
  await expect(page.getByRole("heading", { name: "CTO & Co-Founder" })).toBeVisible();
});

test("a card is answered at once, with cards of its own and questions to go on with", async ({ page }) => {
  let calls = 0;
  page.on("request", (r) => r.url().endsWith("/api/chat") && r.method() === "POST" && calls++);
  await open(page, "/");
  await page.getByRole("link", { name: /Where have you worked/ }).click();
  await expect(answers(page)).toContainText("At five companies since 2009");
  await expectAccessible(page);
  expect(calls).toBe(0);
  await page.getByRole("button", { name: /arabam\.com/ }).first().click();
  await expect(page).toHaveURL(/\/cv$/);
  await expect(page.getByRole("heading", { name: "DevSecOps Manager" })).toBeVisible();
  // the conversation is still there
  await page.getByRole("link", { name: /^Ask/ }).click();
  await expect(answers(page)).toHaveCount(1);
});

test("Ask starts from the box in the middle, shows it the question under the pointer, and sends it to the foot", async ({ page }) => {
  await open(page, "/");
  const box = page.getByRole("textbox", { name: "Your question" });
  const middle = async () => { const b = (await box.boundingBox())!; return (b.y + b.height / 2) / page.viewportSize()!.height; };
  expect(await middle()).toBeLessThan(0.65);
  await page.getByRole("link", { name: /What is Asya Mail/ }).hover();
  await expect(box).toHaveAttribute("placeholder", "What is Asya Mail?");
  await page.getByRole("link", { name: /How do I reach you/ }).focus();
  await expect(box).toHaveAttribute("placeholder", "How do I reach you?");
  await box.fill("What is Asya KDE?");
  await expect(box).toHaveAttribute("placeholder", "Ask me anything");
  await box.press("Enter");
  await expect(answers(page)).toBeVisible();
  // the visitor can go on typing at once
  await expect(box).toBeFocused();
  await expect.poll(middle).toBeGreaterThan(0.85);
});

test("a question of the visitor's own goes to the Worker, and the topic brings its cards", async ({ page }) => {
  await visitor(page, "192.0.2.1");
  await open(page, "/");
  await ask(page, "Do you use Plasma every day?");
  await expect(answers(page)).toHaveText("It is my desktop theme.");
  await expect(page.locator(".app")).toContainText("Asya KDE");
  await ask(page, "Do you like coffee?");
  await expect(answers(page).last()).toHaveText("I haven’t written about that here. LinkedIn is the place to ask.");
  await ask(page, "And how many turns was that?");
  await expect(answers(page).last()).toHaveText("Turns: 5");
});

test("when the model fails or refuses, the prepared answers stand in", async ({ page }) => {
  await visitor(page, "192.0.2.2");
  await open(page, "/");
  await ask(page, "Overloaded: what is Asya KDE?");
  await expect(answers(page)).toContainText("It’s the theme my own desktop wears");
  await ask(page, "refuse this");
  await expect(answers(page).last()).toContainText("I don’t have an answer for that yet");
});

test("asking for the CV opens Climb", async ({ page }) => {
  await open(page, "/");
  await ask(page, "show me your CV");
  await expect(page).toHaveURL(/\/cv$/);
});

test("markup in a question stays text", async ({ page }) => {
  await visitor(page, "192.0.2.3");
  await open(page, "/");
  await ask(page, "<img src=x onerror=alert(1)>");
  await expect(page.locator(".said")).toHaveText("<img src=x onerror=alert(1)>");
  await expect(page.locator(".said img")).toHaveCount(0);
});

test("the Worker takes questions from this site only, and only so many a minute", async ({ request }) => {
  const post = (origin: string, data: unknown, ip = "192.0.2.9") => request.post("/api/chat", { data, headers: { origin, "cf-connecting-ip": ip } });
  const here = "http://localhost:4322";
  expect((await post("https://example.org", { q: "hi" })).status()).toBe(403);
  expect((await post(here, { q: "" })).status()).toBe(400);
  expect((await post(here, { q: "x".repeat(401) })).status()).toBe(400);
  expect(await (await request.get("/api/chat")).json()).toEqual({ open: true });
  expect((await request.put("/api/chat")).status()).toBe(405);
  expect((await request.get("/api/other")).status()).toBe(404);
  // a minute may turn while the questions are being asked: then the count starts again once
  const codes: number[] = [];
  for (let i = 0; i < PER_MINUTE * 2 + 1; i++) codes.push((await post(here, { q: "hi" })).status());
  expect(codes.slice(0, PER_MINUTE)).toEqual(Array(PER_MINUTE).fill(200));
  expect(codes).toContain(429);
  expect((await post(here, { q: "hi" }, "192.0.2.10")).status()).toBe(200);
});

test("the ball climbs by click, by arrow key and by hand", async ({ page }) => {
  await open(page, "/cv");
  const role = page.locator(".role h2");
  await page.getByRole("button", { name: /^System Administrator/ }).click();
  await expect(role).toHaveText("System Administrator");
  // the way behind the ball: one hop, from the first job to the second
  await expect(page.locator('.trail path[data-on="true"]')).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  await expect(role).toHaveText("Monitoring Systems Admin & DevOps");
  await page.keyboard.press("End");
  await expect(role).toHaveText("CTO & Co-Founder");
  await page.waitForFunction(() => document.querySelector(".ball")!.getAnimations().length === 0);
  const ball = (await page.locator(".ball").boundingBox())!;
  const first = (await page.getByRole("button", { name: /^IT Specialist/ }).boundingBox())!;
  await page.mouse.move(ball.x + ball.width / 2, ball.y + ball.height / 2);
  await page.mouse.down();
  await page.mouse.move(first.x + first.width / 2, first.y, { steps: 12 });
  await page.mouse.up();
  await expect(role).toHaveText("IT Specialist");
  await page.getByRole("button", { name: "Ask me about this job" }).click();
  await expect(answers(page)).toContainText("As an IT specialist at Novatek");
});

for (const size of [{ width: 1357, height: 1240 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }, { width: 2560, height: 1440 }, { width: 820, height: 1180 }]) {
  test(`at ${size.width}x${size.height} the steps stand close under the job, and never over it`, async ({ page }) => {
    await page.setViewportSize(size);
    await openAtRest(page, "/cv");
    const gap = await page.evaluate(() => {
      const end = Math.max(...[".lines", ".tools", ".who .button"].map((s) => document.querySelector(s)!.getBoundingClientRect().bottom));
      return document.querySelector(".stairs")!.getBoundingClientRect().top - end;
    });
    expect(gap).toBeGreaterThan(30);
    expect(gap).toBeLessThan(170);
    // the steps stay a part of the page, not a wall
    const share = await page.evaluate(() => document.querySelector(".stairs")!.clientHeight / innerHeight);
    expect(share).toBeLessThan(0.3);
  });
}

test("a job says what was done and with which tools, and nothing is marked as an example", async ({ page }) => {
  await open(page, "/cv");
  for (const name of ["What I did", "Tools"]) await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Results" })).toHaveCount(0);
  await expect(page.locator(".climb")).not.toContainText(/example|to be added|\b00\b/i);
});

for (const size of [{ width: 1834, height: 1248 }, { width: 1440, height: 900 }, { width: 1440, height: 800 }, { width: 1280, height: 800 }, { width: 1280, height: 680 }, { width: 1024, height: 768 }, { width: 820, height: 1180 }])
  test(`every job is read whole at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page, "/cv");
    for (const step of await page.locator(".step").all()) {
      await step.click();
      const role = page.locator(".role");
      expect(await role.evaluate((e) => e.scrollHeight - e.clientHeight), (await role.getAttribute("aria-label"))!).toBeLessThanOrEqual(1);
    }
  });

for (const size of [{ width: 1834, height: 1248 }, { width: 1440, height: 900 }, { width: 1280, height: 800 }, { width: 820, height: 1180 }])
  test(`education stands clear of the steps at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await openAtRest(page, "/cv");
    await expect(page.locator(".who .extras")).toContainText("Marmara University, 2017 to now");
    expect(await page.evaluate(() => {
      const e = document.querySelector(".who .extras")!.getBoundingClientRect();
      const under = [...document.querySelectorAll(".step")].map((s) => s.getBoundingClientRect()).filter((s) => s.left < e.right);
      return Math.min(...under.map((s) => s.top)) - e.bottom;
    })).toBeGreaterThan(24);
  });

test("the CV on paper tells every job, product and released project, in order", async ({ page }) => {
  await page.goto("/print/cv");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Summary", "Skills", "Experience", "Projects", "Education", "Languages", "Certificates"]);
  for (const s of STEPS) {
    const job = page.locator(".cv-job", { has: page.getByRole("heading", { name: s.title, exact: true }) });
    for (const line of [...s.detail!.did, ...(s.detail!.more ?? [])]) await expect(job).toContainText(line);
  }
  for (const p of [...PRODUCTS, ...PROJECTS.filter((x) => x.release)]) await expect(page.locator(".cv-projects")).toContainText(p.name);
  await expectAccessible(page);
});

test("the CV downloads as a PDF", async ({ page, request }) => {
  await open(page, "/cv");
  const href = await page.getByRole("link", { name: "Download CV" }).getAttribute("href");
  const pdf = await request.get(href!);
  expect(pdf.headers()["content-type"]).toBe("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("a newer release replaces the one the page was built with", async ({ page }) => {
  await page.route("**/api/releases", (r) => r.fulfill({ json: { "asya-kde": { version: "v3.1.0", date: "2027-01-05" }, evil: { version: "v1", date: "2027-01-05" } } }));
  await open(page, "/projects");
  await page.getByRole("group", { name: "Choose a project" }).getByRole("button", { name: /^Asya KDE/ }).click();
  const card = page.getByRole("article", { name: "Asya KDE" });
  await expect(card.getByRole("link", { name: "Get v3.1.0" })).toBeVisible();
  await expect(card).toContainText("5 Jan 2027");
  await expect(card.getByRole("link", { name: "What’s new in v3.1.0" })).toHaveAttribute("href", /releases\/tag\/v3\.1\.0$/);
  await page.getByRole("group", { name: "Choose a project" }).getByRole("button", { name: /^Asya Mail/ }).click();
  await expect(page.getByRole("article", { name: "Asya Mail" })).toContainText("v1.3.0");
});

for (const size of [{ width: 1357, height: 934 }, { width: 768, height: 1024 }, { width: 900, height: 700 }, { width: 800, height: 600 }, { width: 390, height: 844 }, { width: 360, height: 640 }]) test(`at ${size.width}x${size.height} Build shows all the projects, one on the stage, with every picture dark`, async ({ page }) => {
  await page.setViewportSize(size);
  await open(page, "/projects");
  const row = page.getByRole("group", { name: "Choose a project" });
  await expect(row.getByRole("button")).toHaveCount(PROJECTS.length);
  for (const name of ["Asya Connect", "Asya Files", "Asya Drive", "Asya Terminal", "Asya KDE", "Asya Mail"]) {
    await row.getByRole("button", { name: new RegExp(`^${name}`) }).click();
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.getByRole("article", { name })).toBeVisible();
    // the longest name keeps inside its own place
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".pick, .project-words")].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth).map((e) => e.textContent))).toEqual([]);
    // the mark comes to rest exactly on the chosen one
    await expect.poll(() => page.evaluate(() => {
      const [m, b] = ['.pick-mark[data-on="true"]', '.pick[aria-pressed="true"]'].map((q) => document.querySelector(q)!.getBoundingClientRect());
      return Math.max(Math.abs(m.x - b.x), Math.abs(m.y - b.y), Math.abs(m.width - b.width), Math.abs(m.height - b.height));
    })).toBeLessThan(1);
  }
  // a press brings the next window to the front, or the one pressed
  const mail = page.getByRole("article", { name: "Asya Mail" });
  await mail.getByRole("button", { name: /picture 1 of 3/ }).click();
  await expect(mail.getByRole("button", { name: /picture 2 of 3/ })).toBeVisible();
  await mail.getByRole("button", { name: /^Show .*inbox/ }).press("Enter");
  await expect(mail.getByRole("button", { name: /picture 1 of 3/ })).toBeVisible();

  const light = await page.evaluate(async () => {
    const over: string[] = [];
    for (const img of document.querySelectorAll<HTMLImageElement>(".window img")) {
      await img.decode();
      const c = new OffscreenCanvas(32, 20).getContext("2d")!;
      c.drawImage(img, 0, 0, 32, 20);
      const d = c.getImageData(0, 0, 32, 20).data;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += (d[i] + d[i + 1] + d[i + 2]) / 3;
      if (sum / 640 > 90) over.push(img.src);
    }
    return over;
  });
  expect(light).toEqual([]);
});

test("less motion: nothing moves, and everything still works", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/");
  await page.getByRole("link", { name: /What is Asya KDE/ }).click();
  await expect(answers(page)).toBeVisible();
  await page.getByRole("link", { name: /^Climb/ }).click();
  await page.getByRole("button", { name: /^IT Specialist/ }).click();
  await expect(page.locator(".role h2")).toHaveText("IT Specialist");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("without JavaScript every page still says what it has to", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("link", { name: /Where have you worked/ }).click();
  await expect(page).toHaveURL(/\/cv$/);
  await expect(page.locator(".plain article")).toHaveCount(7);
  // the last job can be reached, though the page itself never scrolls
  await page.locator(".plain article").last().scrollIntoViewIfNeeded();
  await expect(page.locator(".plain article").last()).toBeInViewport();
  await page.getByRole("link", { name: /^Build/ }).click();
  await expect(page.getByRole("link", { name: `Get ${PROJECTS.find((p) => p.repo === "asya-kde")!.release!.version}` })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Asya Files", exact: true })).toBeVisible();
  await context.close();
});

test("without a model the prepared answers speak, the page says so, and no question leaves the browser", async ({ page }) => {
  const sent: string[] = [];
  await page.route("**/api/chat", (r) => {
    sent.push(r.request().method());
    return r.fulfill({ json: { open: false } });
  });
  await open(page, "/");
  await expect(page.locator(".note")).toHaveText("The answers are prepared, from my CV and projects. Your question stays in your browser.");
  await ask(page, "tell me about langflow and AI");
  await expect(answers(page)).toContainText("Langflow");
  await ask(page, "Do you like coffee?");
  await expect(answers(page).last()).toContainText("I don’t have an answer for that yet");
  expect(sent).toEqual(["GET"]);
});

test("with a model the page says where a question goes", async ({ page }) => {
  await open(page, "/");
  await expect(page.locator(".note")).toContainText("Gemma, an open AI model at Cloudflare");
});

test("a shared link has a picture, and search engines find every page", async ({ page, request }) => {
  await page.goto("/");
  const meta = (p: string) => page.locator(`meta[property="${p}"]`).getAttribute("content");
  expect(await meta("og:image")).toBe("https://doguspeynirci.com/card.png");
  const png = await (await request.get("/card.png")).body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  const touch = await (await request.get("/apple-touch-icon.png")).body();
  expect([touch.readUInt32BE(16), touch.readUInt32BE(20)]).toEqual([180, 180]);
  expect((await request.get("/icon.svg")).headers()["content-type"]).toContain("image/svg+xml");
  const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(person).toMatchObject({ "@type": "Person", name: "Dogus Peynirci", worksFor: { name: "EasyContact AI" } });
  expect(await (await request.get("/robots.txt")).text()).toContain("https://doguspeynirci.com/sitemap.xml");
  const map = [...(await (await request.get("/sitemap.xml")).text()).matchAll(/<loc>https:\/\/doguspeynirci\.com([^<]*)/g)].map((m) => m[1]);
  expect(map).toEqual(["/", "/cv", "/projects", ...PROJECTS.map((p) => `/projects/${p.repo}`)]);
  for (const path of map) expect((await request.get(path)).status(), path).toBe(200);
});

test("only the site's own scripts may run", async ({ page }) => {
  const headers = (await page.goto("/"))!.headers();
  expect(headers["content-security-policy"]).toContain("default-src 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  await expect(page.locator(".site[data-ready]")).toBeVisible();
  const ran = await page.evaluate(() => {
    const s = document.createElement("script");
    s.textContent = "window.ran = true";
    document.head.append(s);
    return "ran" in window;
  });
  expect(ran).toBe(false);
});

test("on a phone education stands under the job, once", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/cv");
  const extras = page.locator(".role .extras");
  await extras.scrollIntoViewIfNeeded();
  await expect(extras).toBeInViewport();
  await expect(extras).toContainText("Marmara University, 2017 to now");
  await expect(page.locator(".who .extras")).toBeHidden();
});

for (const size of SIZES)
  test(`the photo is loaded and clear of the name at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await openAtRest(page, "/cv");
    const photo = page.getByRole("img", { name: "Dogus Peynirci" });
    await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(480);
    const [p, n] = [(await photo.boundingBox())!, (await page.locator(".who h1").boundingBox())!];
    expect(p.width).toBeCloseTo(p.height, 0);
    expect(p.y + p.height <= n.y || p.x + p.width <= n.x).toBe(true);
  });

test("an agent that runs no script reads every job, and llms.txt says the same", async ({ request }) => {
  const html = (await (await request.get("/cv")).text()).replaceAll("&amp;", "&").replaceAll("&#x27;", "'");
  const llms = await request.get("/llms.txt");
  expect(llms.headers()["content-type"]).toContain("text/plain");
  const text = await llms.text();
  expect(text).toMatch(/^# Dogus Peynirci\n\n> CTO/);
  for (const s of STEPS) for (const line of [s.title, ...s.detail!.did, ...s.detail!.tools]) {
    expect(html).toContain(line);
    expect(text).toContain(line);
  }
  for (const p of PROJECTS) expect(text).toContain(`](https://doguspeynirci.com/projects/${p.repo}): ${p.text}`);
  expect(text).not.toMatch(/@|\+90|undefined|null/);
  expect(await (await request.get("/robots.txt")).text()).toContain("Content-Signal: search=yes, ai-input=yes, ai-train=yes");
});

test("a project's page tells agents whose project it is", async ({ page }) => {
  await page.goto("/projects/asya-mail");
  expect(JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)).toMatchObject({
    "@type": "SoftwareSourceCode",
    name: "Asya Mail",
    codeRepository: "https://github.com/dogusp/asya-mail",
    programmingLanguage: ["Rust", "Qt Quick"],
    author: { "@id": "https://doguspeynirci.com/#me", name: "Dogus Peynirci" },
  });
});

test("a question that hangs in the model's queue is asked again and answered", async ({ page }) => {
  await visitor(page, "192.0.2.4");
  await open(page, "/");
  await ask(page, "Is there a queue?");
  await expect(answers(page)).toHaveText("Turns: 1", { timeout: 6500 });
});

for (const [name, userAgent] of [["Windows", "(Windows NT 10.0; Win64; x64)"], ["macOS", "(Macintosh; Intel Mac OS X 10_15_7)"], ["Linux", "(X11; Linux x86_64)"]])
  test(`a visitor on ${name} finds its download first, on both pages`, async ({ browser }) => {
    const context = await browser.newContext({ userAgent: `Mozilla/5.0 ${userAgent}` });
    const page = await context.newPage();
    await page.route("**/api/releases", (r) => r.fulfill({ json: {} }));
    for (const path of ["/projects", "/projects/asya-mail"]) {
      await open(page, path);
      if (path === "/projects") await page.getByRole("group", { name: "Choose a project" }).getByRole("button", { name: /^Asya Mail/ }).click();
      const sheet = page.getByRole("group", { name: "Download Asya Mail v1.3.0" });
      await expect(sheet).toBeHidden();
      await page.getByRole("button", { name: "Download", exact: true }).click();
      await expect(sheet.getByRole("list").first()).toHaveAccessibleName(name);
      await expect(sheet.getByRole("listitem")).toHaveCount(6);
      const links = await sheet.getByRole("listitem").getByRole("link").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
      for (const l of links) expect(l).toMatch(/^https:\/\/github\.com\/dogusp\/asya-mail\/releases\/download\/v1\.3\.0\/[^/]+\.(exe|dmg|deb|rpm|flatpak|AppImage)$/);
      await expect(sheet).toContainText("Windows and macOS warn before the first start");
      await expectAccessible(page);
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();
    }
    await context.close();
  });

test("a new release brings its own files, and one without files the way to GitHub", async ({ page }) => {
  await page.route("**/api/releases", (r) => r.fulfill({ json: { "asya-mail": { version: "v2.0.0", date: "2027-01-05", files: [{ name: "asya-mail-2.0.0-x86_64.flatpak", size: "30 MB" }] } } }));
  await open(page, "/projects/asya-mail");
  await page.getByRole("button", { name: "Download", exact: true }).click();
  await expect(page.getByRole("link", { name: /^Flatpak/ })).toHaveAttribute("href", /download\/v2\.0\.0\/asya-mail-2\.0\.0-x86_64\.flatpak$/);
  await expect(page.locator(".sheet li")).toHaveCount(1);
  await open(page, "/projects/asya-kde");
  await expect(page.getByRole("link", { name: `Get ${PROJECTS.find((p) => p.repo === "asya-kde")!.release!.version}` })).toBeVisible();
  await expect(page.getByRole("button", { name: "Download", exact: true })).toHaveCount(0);
});

test("the downloads open without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/projects/asya-mail");
  await page.getByRole("button", { name: "Download", exact: true }).click();
  await expect(page.getByRole("link", { name: /^Fedora/ })).toBeVisible();
  await context.close();
});

for (const size of [{ width: 1280, height: 640 }, { width: 1280, height: 720 }, { width: 1366, height: 768 }, { width: 1024, height: 768 }, { width: 820, height: 1180 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }, { width: 360, height: 640 }])
  test(`the downloads open whole at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const path of ["/projects#asya-mail", "/projects/asya-mail", "/projects#asya-drive", "/projects/asya-drive"]) {
      // a change of the part after # alone would not load the page
      await page.goto("about:blank");
      await open(page, path);
      const button = page.getByRole("button", { name: "Download", exact: true });
      await button.click();
      const sheet = page.locator(".sheet:popover-open");
      await sheet.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
      const [s, b] = [(await sheet.boundingBox())!, (await button.boundingBox())!];
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.x + s.width).toBeLessThanOrEqual(size.width);
      expect(s.y + s.height).toBeLessThanOrEqual(size.height);
      // it stands at its button, over, under or beside it, and never on it
      const gaps = [b.y - s.y - s.height, s.y - b.y - b.height, s.x - b.x - b.width];
      expect(Math.max(...gaps), path).toBeGreaterThanOrEqual(0);
      expect(Math.min(...gaps.filter((g) => g >= 0)), path).toBeLessThan(16);
      expect(await sheet.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
    }
  });

test("the apps stand in one bar and what is made for Linux in another", async ({ page }) => {
  await open(page, "/projects");
  await expect(page.getByRole("article", { name: "Asya Mail" })).toBeVisible();
  const names = (bar: string) => page.getByRole("group", { name: bar, exact: true }).locator(".pick b").allTextContents();
  expect(await names("Apps")).toEqual(["Asya Mail", "Asya Drive", "Asya for Git", "Asya Connect", "Asya Files", "Asya Terminal"]);
  expect(await names("Linux")).toEqual(["Asya KDE"]);
  // one mark at a time, in the bar of the chosen project
  await expect(page.locator('.pick-mark[data-on="true"]')).toHaveCount(1);
  await page.getByRole("button", { name: /^Asya KDE/ }).click();
  await expect(page.getByRole("group", { name: "Linux", exact: true }).locator(".pick-mark")).toHaveAttribute("data-on", "true");
  await expect(page.getByRole("group", { name: "Apps", exact: true }).locator(".pick-mark")).toHaveAttribute("data-on", "false");
  const widths = await page.locator(".pick").evaluateAll((all) => all.map((e) => e.getBoundingClientRect().width));
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(14);
});

test("the chosen project stays through a reload, in a shared link and without JavaScript", async ({ page, browser }) => {
  await open(page, "/projects");
  await page.getByRole("button", { name: /^Asya Files/ }).click();
  await expect(page).toHaveURL(/\/projects#asya-files$/);
  await page.reload();
  await expect(page.locator(".site[data-ready]")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article", { name: "Asya Files" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Asya Files/ })).toHaveAttribute("aria-pressed", "true");
  // the address moves nothing on a page that never scrolls
  expect(await page.evaluate(() => [document.scrollingElement!.scrollTop, document.querySelector(".site")!.scrollTop])).toEqual([0, 0]);
  // choosing leaves no trail: one step back leaves Build
  await page.getByRole("link", { name: /^Climb/ }).click();
  await page.goBack();
  await expect(page.getByRole("article", { name: "Asya Files" })).toBeVisible();
  await page.goto("/projects#nothing");
  await expect(page.getByRole("article", { name: "Asya Mail" })).toBeVisible();
  const context = await browser.newContext({ javaScriptEnabled: false });
  const plain = await context.newPage();
  await plain.goto("/projects#asya-drive");
  await expect(plain.getByRole("article", { name: "Asya Drive" })).toBeInViewport();
  await context.close();
});

test("choosing a download moves nothing: one row is lit at a time and the windows behind stand still", async ({ page }) => {
  await open(page, "/projects#asya-drive");
  await page.getByRole("button", { name: /^Download/ }).click();
  const rows = page.locator(".sheet:popover-open li a");
  const deck = () => page.locator('.project[data-on="true"] .deck').evaluate((e) => e.getAttribute("style"));
  const before = await deck();
  for (let i = 0; i < (await rows.count()); i++) {
    await rows.nth(i).hover();
    const lit = await rows.evaluateAll((all) => all.flatMap((e, n) => (getComputedStyle(e).backgroundColor === "rgba(0, 0, 0, 0)" ? [] : [n])));
    expect(lit).toEqual([i]);
  }
  expect(await deck()).toBe(before);
});

for (const size of [{ width: 1440, height: 900 }, { width: 1280, height: 640 }, { width: 900, height: 700 }, { width: 800, height: 600 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 360, height: 640 }])
  test(`no project's buttons reach under the bars at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const p of PROJECTS) {
      await page.goto("about:blank");
      await open(page, `/projects#${p.repo}`);
      await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished)));
      const [buttons, bars] = [(await page.locator('.project[data-on="true"] .actions').boundingBox())!, (await page.locator(".bars").boundingBox())!];
      expect(buttons.y + buttons.height, p.name).toBeLessThanOrEqual(bars.y);
      expect(bars.y + bars.height).toBeLessThanOrEqual(size.height);
    }
  });
