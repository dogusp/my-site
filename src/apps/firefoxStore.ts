import { create } from "zustand";
import { onReset } from "../desktop/store";
import { SITE } from "../content/profile";

/**
 * Firefox's one tab (D42): the address and the history behind and ahead of it. It opens on this site, as
 * a browser opens on its home page; a link from another app opens its address here.
 */
interface FirefoxState {
  url: string;
  back: string[];
  ahead: string[];
  /** Bumped by Reload, to load the frame again. */
  loads: number;
  go(url: string): void;
  goBack(): void;
  goForward(): void;
  reload(): void;
}

export const HOME_PAGE = SITE + "/";

const initial = { url: HOME_PAGE, back: [] as string[], ahead: [] as string[], loads: 0 };

export const useFirefox = create<FirefoxState>()((set) => ({
  ...initial,
  go: (url) => set((s) => (url === s.url ? { loads: s.loads + 1 } : { url, back: [...s.back, s.url], ahead: [] })),
  goBack: () =>
    set((s) => (s.back.length ? { url: s.back.at(-1)!, back: s.back.slice(0, -1), ahead: [s.url, ...s.ahead] } : {})),
  goForward: () =>
    set((s) => (s.ahead.length ? { url: s.ahead[0], ahead: s.ahead.slice(1), back: [...s.back, s.url] } : {})),
  reload: () => set((s) => ({ loads: s.loads + 1 })),
}));

onReset("firefox", () => useFirefox.setState(initial));

/**
 * Where an address can be shown inside the desktop: this site's own pages, which allow it, at the
 * address the page is served from. Other sites (LinkedIn, GitHub) refuse to be embedded; for them
 * Firefox shows its own page and opens the site in a new window (D42).
 */
export function embeddable(url: string, origin: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const site = new URL(SITE);
  if (u.host === site.host || u.host === "www." + site.host) return origin + u.pathname + u.search + u.hash;
  if (u.origin === origin) return u.href;
  return null;
}

/** "www.linkedin.com", as Firefox names a site in its messages. */
export function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
