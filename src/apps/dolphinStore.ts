import { create } from "zustand";
import { HOME, REPO } from "../fs/fs";
import { onReset } from "../desktop/store";
import { onOpen, openIn } from "./open";
import { useKonsole } from "./konsoleStore";

export const TRASH = "trash:/";

/** The folder above, where Up goes; none above the root or the trash. */
export function parentOf(path: string): string | null {
  if (path === TRASH || path === "/") return null;
  return path.slice(0, path.lastIndexOf("/")) || "/";
}

const quote = (p: string) => (/^[\w./~-]+$/.test(p) ? p : `'${p}'`);

/** Open Terminal Here: Konsole, in the folder shown. */
export function openTerminal(path: string): void {
  const k = useKonsole.getState();
  if (k.started) void k.submit(`cd ${quote(path)}`);
  else void k.start().then(() => useKonsole.getState().submit(`cd ${quote(path)}`));
  openIn("konsole");
}

export interface Pane {
  path: string;
  back: string[];
  forward: string[];
  /** Folders opened in place with their chevron. */
  expanded: string[];
  selected: string | null;
  filter: string;
}

interface DolphinState {
  panes: Pane[];
  /** The pane that takes the toolbar's actions. */
  active: number;
  split: boolean;
  hidden: boolean;
  filterBar: boolean;
  go(path: string, pane?: number): void;
  back(): void;
  forward(): void;
  setActive(pane: number): void;
  select(path: string | null, pane?: number): void;
  toggleExpand(path: string, pane: number): void;
  toggleSplit(): void;
  toggleHidden(): void;
  toggleFilter(): void;
  setFilter(text: string): void;
}

const pane = (path: string): Pane => ({ path, back: [], forward: [], expanded: [], selected: null, filter: "" });

/** As the owner's reference shows it: the repository on the left, its src on the right. */
const fresh = () => ({ panes: [pane(REPO), pane(`${REPO}/src`)], active: 1, split: true, hidden: true, filterBar: false });

export const useDolphin = create<DolphinState>()((set, get) => {
  const update = (i: number, fn: (p: Pane) => Partial<Pane>) =>
    set((s) => ({ panes: s.panes.map((p, j) => (j === i ? { ...p, ...fn(p) } : p)) }));
  return {
    ...fresh(),
    go(path, i = get().active) {
      update(i, (p) => (p.path === path ? {} : { path, back: [...p.back, p.path], forward: [], expanded: [], selected: null, filter: "" }));
      set({ active: i });
    },
    back() {
      update(get().active, (p) =>
        p.back.length ? { path: p.back.at(-1)!, back: p.back.slice(0, -1), forward: [p.path, ...p.forward], expanded: [], selected: null } : {},
      );
    },
    forward() {
      update(get().active, (p) =>
        p.forward.length ? { path: p.forward[0], forward: p.forward.slice(1), back: [...p.back, p.path], expanded: [], selected: null } : {},
      );
    },
    setActive(active) {
      set({ active });
    },
    select(path, i = get().active) {
      update(i, () => ({ selected: path }));
      set({ active: i });
    },
    toggleExpand(path, i) {
      update(i, (p) => ({
        expanded: p.expanded.includes(path) ? p.expanded.filter((e) => e !== path && !e.startsWith(path + "/")) : [...p.expanded, path],
      }));
    },
    toggleSplit() {
      const { split, panes, active } = get();
      // closing keeps the active view, as Dolphin does; opening shows the same folder beside it
      if (split) set({ split: false, panes: [panes[active], panes[active]], active: 0 });
      else set({ split: true, panes: [panes[0], pane(panes[0].path)], active: 1 });
    },
    toggleHidden() {
      set((s) => ({ hidden: !s.hidden }));
    },
    toggleFilter() {
      set((s) => ({ filterBar: !s.filterBar }));
      if (!get().filterBar) for (const i of [0, 1]) update(i, () => ({ filter: "" }));
    },
    setFilter(filter) {
      update(get().active, () => ({ filter }));
    },
  };
});

onReset("dolphin", () => useDolphin.setState(fresh()));
onOpen("dolphin", (path) => {
  const s = useDolphin.getState();
  s.go(path === TRASH || path.startsWith("/") ? path : HOME, s.active);
});
