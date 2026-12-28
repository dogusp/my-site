/**
 * The CV as a PDF (D41): dist/print/cv.html printed by Chromium (Playwright's), A4, into
 * dist/Dogus-Peynirci-CV.pdf. Runs after astro build; the pages are served from dist/ by the script itself.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "@playwright/test";
import { CV_PDF } from "../src/content/profile.ts";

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
await browser.close();
console.log("cv-pdf:", CV_PDF, statSync(out).size, "bytes");
