/**
 * The active app's menus on the bar (D51): Plasma's Global Menu. src/apps/menus.json holds what Dolphin,
 * Kate, Konsole and Okular send it on Fedora 45, read from the running apps on 2026-12-23, first level
 * only. Here the items the site can do get their action; the rest stay grey.
 */
import data from "./menus.json";
import type { AppId } from "../desktop/apps";
import type { MenuEntry, MenuList } from "../desktop/Menu";
import { useDesktop } from "../desktop/store";
import { CV_PDF } from "../content/profile";
import { HOME } from "../fs/fs";
import { openTerminal, parentOf, TRASH, useDolphin } from "./dolphinStore";
import { useKate } from "./kateStore";
import { useKonsole } from "./konsoleStore";
import { useOkular } from "./okularStore";
import { openIn } from "./open";

export interface AppMenu {
  title: string;
  items: MenuList;
}

/** What an item does now: nothing (grey) without `run` or `href`; `on` is a check mark's state. */
interface Action {
  run?: () => void;
  href?: string;
  on?: boolean;
}

const quit = (app: AppId) => (): Action => ({ run: () => useDesktop.getState().close(app) });
const when = (ok: boolean, run: () => void): Action => (ok ? { run } : {});

const ACTIONS: Partial<Record<AppId, Record<string, () => Action>>> = {
  dolphin: {
    "File/Quit": quit("dolphin"),
    "Edit/Filter…": () => ({ run: useDolphin.getState().toggleFilter }),
    "View/Show Previews": () => ({ on: true }),
    "View/Show Hidden Files": () => ({ run: useDolphin.getState().toggleHidden, on: useDolphin.getState().hidden }),
    "View/Split": () => ({ run: useDolphin.getState().toggleSplit }),
    "View/Focus Other View": () => {
      const s = useDolphin.getState();
      return when(s.split, () => s.setActive(1 - s.active));
    },
    "Go/Up": () => {
      const s = useDolphin.getState();
      const up = parentOf(s.panes[s.active].path);
      return when(up !== null, () => s.go(up!));
    },
    "Go/Back": () => {
      const s = useDolphin.getState();
      return when(s.panes[s.active].back.length > 0, s.back);
    },
    "Go/Forward": () => {
      const s = useDolphin.getState();
      return when(s.panes[s.active].forward.length > 0, s.forward);
    },
    "Go/Home": () => ({ run: () => useDolphin.getState().go(HOME) }),
    "Tools/Open Terminal": () => ({ run: () => openIn("konsole") }),
    "Tools/Open Terminal Here": () => {
      const s = useDolphin.getState();
      const { path } = s.panes[s.active];
      return when(path !== TRASH, () => openTerminal(path));
    },
  },
  konsole: {
    "File/Open File Manager": () => ({ run: () => openIn("dolphin", useKonsole.getState().cwd) }),
    "File/Close Session": quit("konsole"),
    "File/Close Window": quit("konsole"),
    "View/Clear Scrollback": () => ({ run: useKonsole.getState().clear }),
    "View/Clear Scrollback and Reset": () => ({ run: useKonsole.getState().clear }),
    "Settings/Show Toolbar": () => ({ on: true }),
  },
  kate: {
    "File/New": () => ({ run: useKate.getState().newDoc }),
    "File/Close": () => ({ run: () => useKate.getState().close(useKate.getState().active) }),
    "File/Close Other": () => when(useKate.getState().docs.length > 1, () => useKate.getState().closeOthers()),
    "File/Close All": () => ({ run: () => useKate.getState().closeAll() }),
    "File/Close Window": quit("kate"),
    "File/Quit": quit("kate"),
    "Go/Next Tab": () => when(useKate.getState().docs.length > 1, () => useKate.getState().step(1)),
    "Go/Previous Tab": () => when(useKate.getState().docs.length > 1, () => useKate.getState().step(-1)),
  },
  okular: {
    "File/Save As…": () => ({ href: CV_PDF }),
    "File/Close": quit("okular"),
    "File/Quit": quit("okular"),
    "View/Zoom Out": () => ({ run: () => useOkular.getState().step(-1) }),
    "View/Zoom In": () => ({ run: () => useOkular.getState().step(1) }),
    "View/Zoom to 100%": () => ({ run: () => useOkular.getState().setZoom(1) }),
    "View/Fit Width": () => ({ run: () => useOkular.getState().setZoom(null), on: useOkular.getState().zoom === null }),
    "Settings/Show Sidebar": () => ({ run: useOkular.getState().toggleSidebar, on: useOkular.getState().sidebar }),
  },
};

const MENUS = data as Partial<Record<AppId, { title: string; items: (MenuEntry | "-")[] }[]>>;

/** The menus' titles, which stand on the bar after the app's name; none for an app without a menu bar. */
export function menuTitles(app: AppId): string[] {
  return MENUS[app]?.map((m) => m.title) ?? [];
}

/** One menu as it is now, its items with what they do. */
export function appMenu(app: AppId, title: string): MenuList {
  const menu = MENUS[app]?.find((m) => m.title === title);
  return (menu?.items ?? []).map((i) => {
    if (i === "-") return i;
    const a = ACTIONS[app]?.[`${title}/${i.text}`]?.() ?? {};
    return { ...i, toggle: a.on ?? i.toggle, run: a.run, href: a.href };
  });
}

/** The actions' paths, which the tests hold against the real menus. */
export const actionPaths = (): [AppId, string][] =>
  (Object.keys(ACTIONS) as AppId[]).flatMap((app) => Object.keys(ACTIONS[app]!).map((p): [AppId, string] => [app, p]));
