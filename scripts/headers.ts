/**
 * The content policy (D77), written into dist/_headers after the build: scripts only from the site itself, and the few
 * Astro writes into the pages by their hash, so that nothing else can run. Styles may stand in the page: React sets them.
 */
import { createHash } from "node:crypto";
import { appendFileSync, globSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dist = join(import.meta.dirname, "..", "dist");
const hashes = new Set<string>();
for (const file of globSync("**/*.html", { cwd: dist })) {
  for (const [, attributes, code] of readFileSync(join(dist, file), "utf8").matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    // a file of the site's own, or data that no browser runs
    if (/\bsrc=/.test(attributes) || attributes.includes("application/ld+json")) continue;
    hashes.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  }
}
const policy = [
  "default-src 'none'",
  `script-src 'self' ${[...hashes].sort().join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join("; ");
// Cloudflare leaves out a line longer than this without a word
if (policy.length > 1900) throw new Error(`the content policy is too long for _headers: ${policy.length}`);
appendFileSync(join(dist, "_headers"), `
/*
  Content-Security-Policy: ${policy}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000

# the browser's own PDF viewer is not a page of the site
/*.pdf
  ! Content-Security-Policy
`);
console.log("headers:", hashes.size, "scripts allowed by hash");
