// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

// A static site (D3, D8): every page is written at build time, and one React island takes it over.
export default defineConfig({
  site: "https://doguspeynirci.com",
  output: "static",
  // /cv and not /cv/: Cloudflare serves cv.html there and sends /cv/ to it
  build: { format: "file" },
  trailingSlash: "ignore",
  integrations: [react()],
  // the dev toolbar would cover the foot of a page that never scrolls
  devToolbar: { enabled: false },
});
