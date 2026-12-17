// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

// A static site (D3, D8): every page is written at build time; the desktop is a React island.
export default defineConfig({
  site: "https://doguspeynirci.com",
  output: "static",
  integrations: [react()],
  // the dev toolbar would sit on the desktop's own bottom edge
  devToolbar: { enabled: false },
});
