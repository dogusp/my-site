import { useFirefox } from "./firefoxStore";
import { openIn } from "./open";

/** A link on the desktop opens in Firefox, as a click on a link does in a Plasma session (D42). */
export function openUrl(url: string): void {
  useFirefox.getState().go(url);
  openIn("firefox");
}
