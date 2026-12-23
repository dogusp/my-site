/** The apps on the desktop (D11). Each one's window is built in its own step (B3 to B5). */

export type AppId = "mykde" | "dolphin" | "konsole" | "kate" | "settings" | "welcome" | "okular" | "firefox";

export interface App {
  id: AppId;
  /** The name in Overview, the system menu and the bar. */
  name: string;
  /** The generic name: beside the name in Overview's results, and what a search also matches. */
  generic: string;
  /** Ion's icon; null for my-kde, whose icon is the theme's mark in the site's frame (D52). */
  icon: string | null;
  /** The window's title, as the app sets it. */
  title: string;
  /** The window's size when it opens, at 1440 x 900, from the approved boards. */
  size: { w: number; h: number };
  /** The app draws its own title bar (client-side decorations), as Firefox does. */
  csd?: boolean;
}

export const APPS: Record<AppId, App> = {
  mykde: {
    id: "mykde",
    name: "my-kde",
    generic: "Plasma theme",
    icon: null,
    title: "my-kde",
    size: { w: 492, h: 520 },
  },
  dolphin: {
    id: "dolphin",
    name: "Dolphin",
    generic: "File Manager",
    icon: "org.kde.dolphin",
    title: "my-kde — Dolphin",
    size: { w: 1240, h: 760 },
  },
  konsole: {
    id: "konsole",
    name: "Konsole",
    generic: "Terminal",
    icon: "org.kde.konsole",
    title: "my-kde : bash — Konsole",
    size: { w: 720, h: 266 },
  },
  kate: {
    id: "kate",
    name: "Kate",
    generic: "Advanced Text Editor",
    icon: "org.kde.kate",
    title: "build.py — Kate",
    size: { w: 1240, h: 760 },
  },
  settings: {
    id: "settings",
    name: "System Settings",
    generic: "System Settings",
    icon: "systemsettings",
    title: "Global Theme — System Settings",
    size: { w: 800, h: 560 },
  },
  // the names and icons from the apps' own desktop files on Fedora 45 (D39 to D42)
  welcome: {
    id: "welcome",
    name: "Welcome Center",
    generic: "Welcome Center",
    icon: "start-here-kde-plasma",
    title: "Welcome Center",
    size: { w: 670, h: 635 },
  },
  okular: {
    id: "okular",
    name: "Okular",
    generic: "Document Viewer",
    icon: "okular",
    title: "Dogus Peynirci — CV — Okular",
    size: { w: 1120, h: 836 },
  },
  firefox: {
    id: "firefox",
    name: "Firefox",
    generic: "Web Browser",
    icon: "firefox",
    title: "Mozilla Firefox",
    size: { w: 1120, h: 760 },
    csd: true,
  },
};

/**
 * The system menu's Recent Items › Applications. A real session lists the six used last; here every app
 * is on it, so that a closed one is two clicks away (D49).
 */
export const RECENT_APPS: AppId[] = ["settings", "mykde", "dolphin", "konsole", "kate", "firefox", "okular", "welcome"];

/** Overview's search over the apps: by name or generic name, alphabetical. */
export function searchApps(query: string): AppId[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return (Object.keys(APPS) as AppId[])
    .filter((a) => `${APPS[a].name} ${APPS[a].generic}`.toLowerCase().includes(q))
    .sort((a, b) => APPS[a].name.localeCompare(APPS[b].name, "en", { sensitivity: "base" }));
}
