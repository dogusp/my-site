/**
 * The desktop's state: the theme, the windows and their stacking, the virtual desktops, the launcher,
 * the switcher and the screen (on, locked, asleep). Nothing is kept between visits: Shut down puts it
 * back as it was when the page opened (D23).
 */
import { create } from "zustand";
import { APPS, type AppId } from "./apps";
import { defaultAccent, panel, type Variant } from "../theme/mykde";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Win {
  app: AppId;
  desktop: number;
  rect: Rect;
  minimized: boolean;
  maximized: boolean;
}

export type Screen = "on" | "locked" | "asleep";

/** The bar's popups (D32): the clock's calendar, and the tray's overflow on its list or on Notifications. */
/**
 * The wallpaper (D34), as Plasma's Image and Plain Color plugins keep it: the image's fill mode and,
 * when it does not fill the screen, a blurred copy or a solid colour around it.
 */
export type Fill = "crop" | "stretch" | "fit" | "pad";
export interface Wallpaper {
  type: "image" | "color";
  fill: Fill;
  blur: boolean;
  /** The colour around an image that does not fill the screen (org.kde.image's default). */
  back: string;
  /** The Plain Color wallpaper's colour (org.kde.color's default). */
  color: string;
}
export const WALLPAPER: Wallpaper = { type: "image", fill: "crop", blur: false, back: "#ffffff", color: "#1d99f3" };

export type Popup = "calendar" | "tray" | "notifications" | null;

export interface Viewport {
  w: number;
  h: number;
}

/** The smallest a window gets when resized: Plasma's own floor for most apps. */
export const MIN = { w: 360, h: 200 };

/** What an app forgets when its window closes, as a real app does when it quits. */
const resets = new Map<AppId, () => void>();
export function onReset(app: AppId, fn: () => void): void {
  resets.set(app, fn);
}

/** The two virtual desktops of the owner's session. */
export const DESKTOPS = 2;

interface Data {
  variant: Variant;
  accent: string;
  dock: boolean;
  wallpaper: Wallpaper;
  viewport: Viewport;
  /** Stacking order: the last one is on top. */
  windows: Win[];
  active: AppId | null;
  desktop: number;
  launcher: boolean;
  /** The switcher's list (most recently used first) and the chosen entry, while it is open. */
  switcher: { list: AppId[]; index: number } | null;
  screen: Screen;
  /** Where the screen goes when it wakes: back to the lock screen if it slept from there. */
  wakeTo: "on" | "locked";
  popup: Popup;
  /** Notifications' Do not disturb switch. */
  dnd: boolean;
}

interface Actions {
  setViewport(v: Viewport): void;
  setTheme(t: Partial<Pick<Data, "variant" | "accent" | "dock">>): void;
  toggleVariant(): void;
  setWallpaper(w: Wallpaper): void;
  open(app: AppId): void;
  focus(app: AppId): void;
  close(app: AppId): void;
  minimize(app: AppId): void;
  toggleMaximize(app: AppId): void;
  setRect(app: AppId, rect: Rect): void;
  /** A click on the app's dock entry: open it, bring it up, or minimize it when it is the active one. */
  dockClick(app: AppId): void;
  setDesktop(n: number): void;
  setLauncher(open: boolean): void;
  setPopup(popup: Popup): void;
  toggleDnd(): void;
  switcherStep(by: number): void;
  switcherPick(index: number): void;
  switcherCommit(): void;
  switcherCancel(): void;
  lock(): void;
  sleep(): void;
  wake(): void;
  unlock(): void;
  shutDown(): void;
}

export type DesktopState = Data & Actions;

/** The free area: right of the dock, under the bar. */
export function workArea(s: Pick<Data, "dock" | "viewport">): Rect {
  const left = s.dock ? panel.dock_height : 0;
  return { x: left, y: panel.height, w: Math.max(0, s.viewport.w - left), h: Math.max(0, s.viewport.h - panel.height) };
}

/** A window kept on the screen: its title bar stays reachable, as KWin keeps it. */
export function clampRect(r: Rect, area: Rect): Rect {
  const w = Math.max(Math.min(r.w, area.w), Math.min(MIN.w, area.w));
  const h = Math.max(Math.min(r.h, area.h), Math.min(MIN.h, area.h));
  const x = Math.min(Math.max(r.x, area.x - w + 80), area.x + area.w - 80);
  const y = Math.min(Math.max(r.y, area.y), area.y + area.h - 34);
  return { x, y, w, h };
}

/** Where a newly opened window goes: centred in the free area, a step down and right for each open one. */
export function placement(app: AppId, area: Rect, open: number): Rect {
  const w = Math.min(APPS[app].size.w, area.w - 32);
  const h = Math.min(APPS[app].size.h, area.h - 32);
  const step = 28 * (open % 6);
  // the cascade steps down and right, but never past the work area's edge
  const x = Math.min(area.x + (area.w - w) / 2 + step, area.x + area.w - w);
  const y = Math.min(area.y + Math.max(16, (area.h - h) / 2) + step, area.y + area.h - h);
  return {
    x: Math.round(Math.max(area.x, x)),
    y: Math.round(Math.max(area.y, y)),
    w,
    h,
  };
}

/**
 * Welcome Center opens by itself once, on the first visit, as plasma-welcome does after the first login
 * (D39). The one thing kept between visits (an exception to D23): that it has been shown.
 */
const WELCOMED = "my-site:welcomed";
export function welcomed(): boolean {
  try {
    // no storage (the server, the unit tests): nothing to welcome
    return !globalThis.localStorage || globalThis.localStorage.getItem(WELCOMED) === "1";
  } catch {
    return true;
  }
}
export function markWelcomed(): void {
  try {
    globalThis.localStorage?.setItem(WELCOMED, "1");
  } catch {
    // private browsing without storage: it opens again next time
  }
}

/**
 * The desktop as the page opens: the approved S2 board (1440 x 900) at the visitor's size. System
 * Settings is in front, my-kde beside it, Konsole behind both; on the first visit Welcome Center is in
 * front of them all (the approved board, D39).
 */
export function opening(viewport: Viewport, welcome = false): Data {
  const sx = viewport.w / 1440;
  const sy = viewport.h / 900;
  const base = { dock: true, viewport };
  const area = workArea(base);
  const at = (app: AppId, x: number, y: number, w: number, h: number): Win => ({
    app,
    desktop: 0,
    rect: clampRect({ x: Math.round(x * sx), y: Math.round(y * sy), w, h }, area),
    minimized: false,
    maximized: false,
  });
  return {
    variant: "dark",
    accent: defaultAccent,
    dock: true,
    wallpaper: WALLPAPER,
    viewport,
    windows: [
      at("konsole", 600, 600, 720, 270),
      at("mykde", 916, 64, 492, 520),
      at("settings", 84, 64, 800, 560),
      ...(welcome ? [at("welcome", (viewport.w - 670) / 2 / sx, 150, 670, 635)] : []),
    ],
    active: welcome ? "welcome" : "settings",
    desktop: 0,
    launcher: false,
    switcher: null,
    screen: "on",
    wakeTo: "on",
    popup: null,
    dnd: false,
  };
}

/** The windows of the current desktop, most recently used first: the switcher's order. */
export function recentFirst(s: Pick<Data, "windows" | "desktop">): AppId[] {
  return s.windows
    .filter((w) => w.desktop === s.desktop)
    .map((w) => w.app)
    .reverse();
}

/** The top window that is showing on the current desktop: the one that gets focus when another goes. */
function topShowing(windows: Win[], desktop: number): AppId | null {
  for (let i = windows.length - 1; i >= 0; i--) {
    const w = windows[i];
    if (w.desktop === desktop && !w.minimized) return w.app;
  }
  return null;
}

function raise(windows: Win[], app: AppId, patch: Partial<Win> = {}): Win[] {
  const w = windows.find((x) => x.app === app);
  if (!w) return windows;
  return [...windows.filter((x) => x.app !== app), { ...w, ...patch }];
}

export const useDesktop = create<DesktopState>()((set, get) => ({
  ...opening({ w: 1440, h: 900 }),

  setViewport(viewport) {
    set((s) => {
      const area = workArea({ dock: s.dock, viewport });
      return { viewport, windows: s.windows.map((w) => ({ ...w, rect: clampRect(w.rect, area) })) };
    });
  },

  setTheme(t) {
    set((s) => {
      const next = { ...s, ...t };
      const area = workArea(next);
      return { ...t, windows: s.windows.map((w) => ({ ...w, rect: clampRect(w.rect, area) })) };
    });
  },

  setWallpaper(wallpaper) {
    set({ wallpaper });
  },

  toggleVariant() {
    set((s) => ({ variant: s.variant === "dark" ? "light" : "dark" }));
  },

  open(app) {
    const s = get();
    const existing = s.windows.find((w) => w.app === app);
    if (existing) {
      // a window on the other desktop brings that desktop up with it, as Plasma's task manager does
      set({
        desktop: existing.desktop,
        windows: raise(s.windows, app, { minimized: false }),
        active: app,
        launcher: false,
      });
      return;
    }
    const area = workArea(s);
    const open = s.windows.filter((w) => w.desktop === s.desktop && !w.minimized).length;
    set({
      windows: [...s.windows, { app, desktop: s.desktop, rect: placement(app, area, open), minimized: false, maximized: false }],
      active: app,
      launcher: false,
    });
  },

  focus(app) {
    const s = get();
    if (s.active === app && s.windows.at(-1)?.app === app) return;
    set({ windows: raise(s.windows, app, { minimized: false }), active: app });
  },

  close(app) {
    resets.get(app)?.();
    set((s) => {
      const windows = s.windows.filter((w) => w.app !== app);
      return { windows, active: s.active === app ? topShowing(windows, s.desktop) : s.active };
    });
  },

  minimize(app) {
    set((s) => {
      // a minimized window goes under the others, so the next one up takes the focus
      const w = s.windows.find((x) => x.app === app);
      if (!w) return {};
      const windows = [{ ...w, minimized: true }, ...s.windows.filter((x) => x.app !== app)];
      return { windows, active: s.active === app ? topShowing(windows, s.desktop) : s.active };
    });
  },

  toggleMaximize(app) {
    set((s) => ({
      windows: raise(s.windows, app, { maximized: !s.windows.find((w) => w.app === app)?.maximized }),
      active: app,
    }));
  },

  setRect(app, rect) {
    set((s) => ({ windows: s.windows.map((w) => (w.app === app ? { ...w, rect, maximized: false } : w)) }));
  },

  dockClick(app) {
    const s = get();
    const w = s.windows.find((x) => x.app === app);
    if (w && s.active === app && !w.minimized && w.desktop === s.desktop) get().minimize(app);
    else get().open(app);
  },

  setDesktop(n) {
    set((s) => (s.desktop === n ? {} : { desktop: n, active: topShowing(s.windows, n), launcher: false }));
  },

  setLauncher(open) {
    set(open ? { launcher: true, popup: null } : { launcher: false });
  },

  setPopup(popup) {
    set(popup ? { popup, launcher: false, switcher: null } : { popup: null });
  },

  toggleDnd() {
    set((s) => ({ dnd: !s.dnd }));
  },

  switcherStep(by) {
    const s = get();
    if (!s.switcher) {
      const list = recentFirst(s);
      if (list.length === 0) return;
      // the first press chooses the window after the active one
      const start = s.active && list[0] === s.active ? 0 : -1;
      const index = (((start + by) % list.length) + list.length) % list.length;
      set({ switcher: { list, index }, launcher: false, popup: null });
      return;
    }
    const { list, index } = s.switcher;
    set({ switcher: { list, index: (((index + by) % list.length) + list.length) % list.length } });
  },

  switcherPick(index) {
    const s = get();
    if (s.switcher) set({ switcher: { ...s.switcher, index } });
  },

  switcherCommit() {
    const s = get();
    if (!s.switcher) return;
    const app = s.switcher.list[s.switcher.index];
    set({ switcher: null });
    if (app) get().focus(app);
  },

  switcherCancel() {
    set({ switcher: null });
  },

  lock() {
    set({ screen: "locked", launcher: false, switcher: null, popup: null });
  },

  sleep() {
    set((s) => ({
      screen: "asleep",
      wakeTo: s.screen === "locked" ? "locked" : "on",
      launcher: false,
      switcher: null,
      popup: null,
    }));
  },

  wake() {
    set((s) => (s.screen === "asleep" ? { screen: s.wakeTo } : {}));
  },

  unlock() {
    set((s) => (s.screen === "locked" ? { screen: "on" } : {}));
  },

  shutDown() {
    for (const reset of resets.values()) reset();
    set(opening(get().viewport, !welcomed()));
  },
}));
