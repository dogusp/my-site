/** The apps on the desktop (D11). Each one's window is built in its own step (B3 to B5). */

export type AppId = "mykde" | "dolphin" | "konsole" | "kate" | "settings" | "welcome" | "okular" | "firefox";

export interface App {
  id: AppId;
  /** The name in the launcher's list and the dock's tooltip. */
  name: string;
  /** The shorter name under a pinned tile. */
  tile: string;
  /** What the launcher shows beside the name. */
  note: string;
  /** The generic name a search also matches. */
  generic: string;
  /** Ion's icon; null for my-kde, whose own icon comes with X1 (D21). */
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
    tile: "my-kde",
    note: "A KDE Plasma 6 theme",
    generic: "Plasma theme",
    icon: null,
    title: "my-kde",
    size: { w: 492, h: 520 },
  },
  dolphin: {
    id: "dolphin",
    name: "Dolphin",
    tile: "Dolphin",
    note: "Manage your files",
    generic: "File Manager",
    icon: "org.kde.dolphin",
    title: "my-kde — Dolphin",
    size: { w: 1240, h: 760 },
  },
  konsole: {
    id: "konsole",
    name: "Konsole",
    tile: "Konsole",
    note: "Use the command line",
    generic: "Terminal",
    icon: "org.kde.konsole",
    title: "my-kde : bash — Konsole",
    size: { w: 720, h: 270 },
  },
  kate: {
    id: "kate",
    name: "Kate",
    tile: "Kate",
    note: "KDE Advanced Text Editor",
    generic: "Advanced Text Editor",
    icon: "org.kde.kate",
    title: "build.py — Kate",
    size: { w: 1240, h: 760 },
  },
  settings: {
    id: "settings",
    name: "System Settings",
    tile: "Settings",
    note: "Configure the system’s behavior and appearance",
    generic: "System Settings",
    icon: "systemsettings",
    title: "Global Theme — System Settings",
    size: { w: 800, h: 560 },
  },
  // the names, notes and icons from the apps' own desktop files on Fedora 45 (D39 to D42)
  welcome: {
    id: "welcome",
    name: "Welcome Center",
    tile: "Welcome Center",
    note: "Learn more about KDE Plasma",
    generic: "Welcome Center",
    icon: "start-here-kde-plasma",
    title: "Welcome Center",
    size: { w: 670, h: 635 },
  },
  okular: {
    id: "okular",
    name: "Okular",
    tile: "Okular",
    note: "Universal document viewer",
    generic: "Document Viewer",
    icon: "okular",
    title: "Dogus Peynirci — CV — Okular",
    size: { w: 1120, h: 836 },
  },
  firefox: {
    id: "firefox",
    name: "Firefox",
    tile: "Firefox",
    note: "Browse the Web",
    generic: "Web Browser",
    icon: "firefox",
    title: "Mozilla Firefox",
    size: { w: 1120, h: 760 },
    csd: true,
  },
};

/** The dock's pinned apps, in order, and the launcher's pinned tiles. */
export const PINNED: AppId[] = ["mykde", "dolphin", "konsole", "kate", "settings"];

/** The launcher's All apps list: alphabetical, as Plasma sorts it. */
export const ALL: AppId[] = (Object.keys(APPS) as AppId[]).sort((a, b) =>
  APPS[a].name.localeCompare(APPS[b].name, "en", { sensitivity: "base" }),
);
