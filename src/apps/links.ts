import { embeddable, hostOf, useFirefox } from "./firefoxStore";
import { openIn } from "./open";

/**
 * Whether the desktop's Firefox shows an address itself (D43): this site's own pages, and GitHub, which
 * gets a page of its own from GitHub's public API (D44). Any other site forbids being shown inside
 * another one, so its link opens in a new tab of the visitor's browser instead.
 */
export function inFirefox(url: string): boolean {
  const origin = typeof location === "undefined" ? "" : location.origin;
  return embeddable(url, origin) !== null || hostOf(url) === "github.com";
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
