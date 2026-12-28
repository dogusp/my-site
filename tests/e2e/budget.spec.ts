import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

/**
 * The size budget (D37): what a first load of the site, or of a project's page, transfers, at most 1.5 MB. Text (scripts, styles,
 * JSON, SVG, HTML) counts at its gzip size, as Cloudflare sends it compressed; fonts and pictures count
 * as they are. The test compresses it itself, whatever the local server does.
 */
const BUDGET = 1.5 * 1024 * 1024;
const TEXT = /\.(js|css|json|svg|html|txt)$|\/$/;

test.use({ viewport: { width: 1440, height: 900 } });

for (const path of ["/", "/projects/asya-kde"]) test(`the first load of ${path} stays within 1.5 MB`, async ({ page }) => {
  const sizes: { url: string; bytes: number }[] = [];
  page.on("response", async (r) => {
    try {
      const body = await r.body();
      const path = new URL(r.url()).pathname;
      sizes.push({ url: path, bytes: TEXT.test(path) ? gzipSync(body).length : body.length });
    } catch {
      // a redirect or an aborted request has no body
    }
  });
  await page.goto(path, { waitUntil: "networkidle" });
  await expect(page.locator(".site[data-ready]")).toBeVisible();
  await page.waitForLoadState("networkidle");
  const total = sizes.reduce((n, s) => n + s.bytes, 0);
  const report = sizes
    .sort((a, b) => b.bytes - a.bytes)
    .map((s) => `${Math.round(s.bytes / 1024)} KiB ${s.url}`)
    .join("\n");
  test.info().annotations.push({ type: "first load", description: `${Math.round(total / 1024)} KiB\n${report}` });
  expect(total, report).toBeLessThanOrEqual(BUDGET);
});
