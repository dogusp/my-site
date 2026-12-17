import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

/**
 * The size budget (D37): what the desktop's first load transfers, at most 1.5 MB. Text (scripts, styles,
 * JSON, SVG, HTML) counts at its gzip size, as Cloudflare sends it compressed; fonts and pictures count
 * as they are. The preview server sends everything uncompressed, so the test compresses it itself.
 */
const BUDGET = 1.5 * 1024 * 1024;
const TEXT = /\.(js|css|json|svg|html|txt)$|\/$/;

// a first visit: Welcome Center opens too
test.use({ viewport: { width: 1440, height: 900 }, storageState: { cookies: [], origins: [] } });

test("the desktop's first load stays within 1.5 MB", async ({ page }) => {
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
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("[data-desktop][data-ready]")).toBeVisible();
  await page.waitForLoadState("networkidle");
  const total = sizes.reduce((n, s) => n + s.bytes, 0);
  const report = sizes
    .sort((a, b) => b.bytes - a.bytes)
    .map((s) => `${Math.round(s.bytes / 1024)} KiB ${s.url}`)
    .join("\n");
  test.info().annotations.push({ type: "first load", description: `${Math.round(total / 1024)} KiB\n${report}` });
  expect(total, report).toBeLessThanOrEqual(BUDGET);
});
