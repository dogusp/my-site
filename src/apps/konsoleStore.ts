import { create } from "zustand";
import { load, REPO, type Fs } from "../fs/fs";
import { onReset, useDesktop } from "../desktop/store";
import { prompt, run, type Effects, type Line } from "./shell";
import { openIn } from "./open";

interface KonsoleState {
  lines: Line[];
  cwd: string;
  history: string[];
  /** Columns the terminal is wide, for ls. */
  cols: number;
  busy: boolean;
  started: boolean;
  start(): Promise<void>;
  submit(input: string): Promise<void>;
  setCols(cols: number): void;
  /** Clear Scrollback: an empty terminal, the prompt at its top. */
  clear(): void;
}

const fresh = { lines: [] as Line[], cwd: REPO, history: [] as string[], busy: false, started: false };

export const useKonsole = create<KonsoleState>()((set, get) => {
  async function exec(fs: Fs, input: string) {
    const s = { cwd: get().cwd, history: get().history };
    let cleared = false;
    const fx: Effects = {
      open: (app, path) => openIn(app, path),
      clear: () => (cleared = true),
      exit: () => useDesktop.getState().close("konsole"),
    };
    const echo = [...prompt(get().cwd), { t: input }];
    const out = await run(fs, s, input, fx, get().cols);
    set((st) => ({
      cwd: s.cwd,
      lines: cleared ? [] : [...st.lines, echo, ...out],
      history: input.trim() ? [...st.history, input] : st.history,
    }));
  }

  return {
    ...fresh,
    cols: 80,
    // the session the owner's reference shows: ls, then the last three commits
    async start() {
      if (get().started) return;
      set({ started: true, busy: true });
      const fs = await load();
      await exec(fs, "ls");
      await exec(fs, "git log --oneline -3");
      set({ busy: false });
    },
    async submit(input) {
      if (get().busy) return;
      set({ busy: true });
      try {
        await exec(await load(), input);
      } finally {
        set({ busy: false });
      }
    },
    setCols(cols) {
      if (cols !== get().cols) set({ cols });
    },
    clear() {
      set({ lines: [] });
    },
  };
});

onReset("konsole", () => useKonsole.setState({ ...fresh, lines: [], history: [] }));
