/**
 * What the site has to have as files, made by Chromium (Playwright's) from its own pages after astro build: the CV
 * as a PDF (D41), the picture of a shared link and the icon for a phone's home screen (D77). The pages are served
 * from dist/ by the script itself.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "@playwright/test";
import { CARD, CV_PDF } from "../src/content/profile.ts";

const dist = join(import.meta.dirname, "..", "dist");
const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
};

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route("http://cv.local/**", (route) => {
  let path = normalize(decodeURIComponent(new URL(route.request().url()).pathname));
  if (path.endsWith("/")) path += "index.html";
  const file = join(dist, path);
  if (!file.startsWith(dist) || !existsSync(file) || !statSync(file).isFile()) return route.fulfill({ status: 404 });
  return route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? "application/octet-stream" });
});
await page.goto("http://cv.local/print/cv.html");
await page.evaluate(() => document.fonts.ready);
const out = join(dist, CV_PDF);
await page.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });

await page.setViewportSize({ width: 1200, height: 630 });
await page.goto("http://cv.local/print/card.html");
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(dist, CARD) });
await page.setViewportSize({ width: 180, height: 180 });
await page.goto("http://cv.local/icon.svg");
// the phone rounds the corners itself
await page.evaluate(() => document.querySelector("rect")!.removeAttribute("rx"));
await page.screenshot({ path: join(dist, "apple-touch-icon.png") });
await browser.close();
console.log("cv-pdf:", CV_PDF, statSync(out).size, "bytes");
