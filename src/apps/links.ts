import { embeddable, useFirefox } from "./firefoxStore";
import { githubRoute } from "./github";
import { openIn } from "./open";

/**
 * Whether the desktop's Firefox shows an address itself (D43): this site's own pages, and GitHub's
 * profiles and repositories, drawn from GitHub's public API (D44). Any other page forbids being shown
 * inside another site, so its link opens in a new tab of the visitor's browser instead.
 */
export function inFirefox(url: string): boolean {
  const origin = typeof location === "undefined" ? "" : location.origin;
  return embeddable(url, origin) !== null || githubRoute(url).kind !== "other";
}

/** A link on the desktop opens in Firefox, as a click on a link does in a Plasma session (D42, D43). */
export function openUrl(url: string): void {
  if (!inFirefox(url)) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  useFirefox.getState().go(url);
  openIn("firefox");
}
