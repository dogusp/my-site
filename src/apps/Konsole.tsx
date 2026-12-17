import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Glyph } from "../desktop/Glyph";
import { useDesktop } from "../desktop/store";
import { load } from "../fs/fs";
import { useKonsole } from "./konsoleStore";
import { complete, prompt, words, type Line } from "./shell";

function Text({ line }: { line: Line }) {
  return (
    <div className="term-line">
      {line.map((s, i) => (
        <span key={i} style={{ color: s.fg !== undefined ? `var(--ansi-${s.fg})` : undefined, fontWeight: s.b ? 700 : undefined }}>
          {s.t}
        </span>
      ))}
      {line.length === 0 && " "}
    </div>
  );
}

/** Konsole with my-kde's profile (11 pt Ubuntu Sans Mono, a 9 px margin, a still block cursor, no scroll bar). */
export function Konsole({ live = true }: { live?: boolean }) {
  const lines = useKonsole((s) => s.lines);
  const cwd = useKonsole((s) => s.cwd);
  const history = useKonsole((s) => s.history);
  const busy = useKonsole((s) => s.busy);
  const { start, submit, setCols } = useKonsole.getState();
  const [input, setInput] = useState("");
  const [back, setBack] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);

  const active = useDesktop((s) => s.active === "konsole" && !s.switcher);
  useEffect(() => {
    if (live) void start();
  }, [live, start]);
  // the terminal takes the keys whenever its window is the active one
  useEffect(() => {
    if (live && active) screen.current?.focus({ preventScroll: true });
  }, [live, active]);

  // the terminal's width in characters, for ls
  useLayoutEffect(() => {
    if (!live || !screen.current || !probe.current) return;
    const el = screen.current;
    const measure = () => {
      const cw = probe.current!.getBoundingClientRect().width / 10;
      if (cw > 0) setCols(Math.max(20, Math.floor((el.clientWidth - 18) / cw)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [live, setCols]);

  useEffect(() => {
    const el = screen.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, input]);

  async function onKey(e: KeyboardEvent) {
    if (e.altKey || e.metaKey) return;
    if (e.ctrlKey) {
      if (e.key === "l") {
        e.preventDefault();
        await submit("clear");
      } else if (e.key === "c") {
        e.preventDefault();
        useKonsole.setState((s) => ({ lines: [...s.lines, [...prompt(s.cwd), { t: input + "^C" }]] }));
        setInput("");
      } else if (e.key === "u") {
        e.preventDefault();
        setInput("");
      }
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const line = input;
      setInput("");
      setBack(0);
      await submit(line);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      setInput((v) => v.slice(0, -1));
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(0, Math.min(history.length, back + (e.key === "ArrowUp" ? 1 : -1)));
      setBack(next);
      setInput(next === 0 ? "" : history[history.length - next]);
    } else if (e.key === "Tab") {
      e.preventDefault();
      const fs = await load();
      const w = words(input);
      const last = input.endsWith(" ") ? "" : (w.at(-1) ?? "");
      const found = complete(fs, cwd, last);
      if (found.length === 1) setInput(input.slice(0, input.length - last.length) + found[0] + (found[0].endsWith("/") ? "" : " "));
      else if (found.length > 1) {
        // the longest common start, as bash does on the first Tab
        let common = found[0];
        for (const f of found) while (!f.startsWith(common)) common = common.slice(0, -1);
        if (common.length > last.length) setInput(input.slice(0, input.length - last.length) + common);
      }
    } else if (e.key.length === 1) {
      e.preventDefault();
      setInput((v) => v + e.key);
    }
  }

  return (
    <div className="konsole">
      <div className="app-toolbar" role="toolbar" aria-label="Main Toolbar">
        <button type="button" className="tool" aria-label="New Tab" title="New Tab" tabIndex={live ? 0 : -1}>
          <Glyph name="tab-new" />
        </button>
        <button type="button" className="tool" aria-label="Split View" title="Split View" tabIndex={live ? 0 : -1}>
          <Glyph name="view-split-left-right" />
        </button>
      </div>
      <div
        ref={screen}
        className="term"
        role="log"
        aria-label="Terminal"
        aria-live="polite"
        tabIndex={live ? 0 : -1}
        onKeyDown={live ? onKey : undefined}
        onPaste={(e) => {
          e.preventDefault();
          setInput((v) => v + e.clipboardData.getData("text").replace(/\s*\n\s*/g, " "));
        }}
      >
        <span ref={probe} className="term-probe" aria-hidden="true">
          MMMMMMMMMM
        </span>
        {lines.map((l, i) => (
          <Text key={i} line={l} />
        ))}
        {!busy && (
          <div className="term-line">
            <Text line={prompt(cwd)} />
            <span>{input}</span>
            <span className="term-cursor" aria-hidden="true">
              {" "}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
