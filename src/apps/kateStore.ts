import { create } from "zustand";
import { REPO } from "../fs/fs";
import { onReset } from "../desktop/store";
import { onOpen } from "./open";

export interface Doc {
  /** The file's path; an unsaved new document has none. */
  path: string | null;
  /** "Untitled", "Untitled (2)" for new documents. */
  name: string;
  /** The text as edited; null until the file is read and nothing was typed. */
  text: string | null;
  modified: boolean;
  caret: number;
}

export type Panel = "documents" | "symbols" | "git" | "projects" | null;

interface KateState {
  docs: Doc[];
  active: number;
  /** Tabs visited, for the tab bar's back and forward. */
  back: number[];
  forward: number[];
  panel: Panel;
  open(path: string): void;
  newDoc(): void;
  activate(i: number): void;
  close(i: number): void;
  closeOthers(): void;
  closeAll(): void;
  /** The tab beside the open one, round the ends, as Next Tab and Previous Tab go. */
  step(by: 1 | -1): void;
  edit(i: number, text: string, caret: number): void;
  setCaret(i: number, caret: number): void;
  goBack(): void;
  goForward(): void;
  togglePanel(p: Exclude<Panel, null>): void;
}

const doc = (path: string): Doc => ({ path, name: path.slice(path.lastIndexOf("/") + 1), text: null, modified: false, caret: 0 });

/** As the owner's reference shows it: build.py open, the Documents button down and its panel closed. */
const fresh = () => ({ docs: [doc(`${REPO}/tools/build.py`)], active: 0, back: [] as number[], forward: [] as number[], panel: null as Panel });

export const useKate = create<KateState>()((set, get) => ({
  ...fresh(),
  open(path) {
    const at = get().docs.findIndex((d) => d.path === path);
    if (at >= 0) return get().activate(at);
    set((s) => ({ docs: [...s.docs, doc(path)], back: [...s.back, s.active], forward: [], active: s.docs.length }));
  },
  newDoc() {
    const n = get().docs.filter((d) => d.path === null).length;
    const name = n ? `Untitled (${n + 1})` : "Untitled";
    set((s) => ({
      docs: [...s.docs, { path: null, name, text: "", modified: false, caret: 0 }],
      back: [...s.back, s.active],
      forward: [],
      active: s.docs.length,
    }));
  },
  activate(i) {
    if (i === get().active) return;
    set((s) => ({ back: [...s.back, s.active], forward: [], active: i }));
  },
  close(i) {
    const { docs, active } = get();
    // Kate keeps one document open: closing the last leaves an empty Untitled
    const next = docs.filter((_, j) => j !== i);
    const remap = (j: number) => (j > i ? j - 1 : j);
    set({
      docs: next.length ? next : [{ path: null, name: "Untitled", text: "", modified: false, caret: 0 }],
      active: next.length ? Math.min(remap(active === i ? Math.max(0, i - 1) : active), next.length - 1) : 0,
      back: [],
      forward: [],
    });
  },
  closeOthers() {
    set((s) => ({ docs: [s.docs[s.active]], active: 0, back: [], forward: [] }));
  },
  closeAll() {
    set({ docs: [{ path: null, name: "Untitled", text: "", modified: false, caret: 0 }], active: 0, back: [], forward: [] });
  },
  step(by) {
    const { docs, active, activate } = get();
    activate((active + by + docs.length) % docs.length);
  },
  edit(i, text, caret) {
    set((s) => ({ docs: s.docs.map((d, j) => (j === i ? { ...d, text, caret, modified: true } : d)) }));
  },
  setCaret(i, caret) {
    if (get().docs[i]?.caret === caret) return;
    set((s) => ({ docs: s.docs.map((d, j) => (j === i ? { ...d, caret } : d)) }));
  },
  goBack() {
    const { back, active } = get();
    if (!back.length) return;
    set((s) => ({ active: back.at(-1)!, back: s.back.slice(0, -1), forward: [active, ...s.forward] }));
  },
  goForward() {
    const { forward, active } = get();
    if (!forward.length) return;
    set((s) => ({ active: forward[0], forward: s.forward.slice(1), back: [...s.back, active] }));
  },
  togglePanel(p) {
    set((s) => ({ panel: s.panel === p ? null : p }));
  },
}));

onReset("kate", () => useKate.setState(fresh()));
onOpen("kate", (path) => useKate.getState().open(path));
