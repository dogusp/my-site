import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Glyph, type GlyphName } from "../desktop/Glyph";
import { Icon } from "../desktop/AppIcon";
import { useDesktop } from "../desktop/store";
import { theme } from "../theme/mykde";
import { fileIcon, load, read, REPO, type Fs, type Node } from "../fs/fs";
import { mode, styleOf, tokenize, type KateTheme, type Token } from "./highlight";
import { useKate, type Doc, type Panel } from "./kateStore";

const LINE = 18;
const MENUS = ["File", "Edit", "Selection", "View", "Go", "Projects", "LSP Client", "Sessions", "Tools", "Settings", "Help"];

function useFs(): Fs | null {
  const [fs, setFs] = useState<Fs | null>(null);
  useEffect(() => {
    let on = true;
    void load().then((f) => on && setFs(f));
    return () => {
      on = false;
    };
  }, []);
  return fs;
}

/** The document's text: what was typed, or the file as the repository has it. */
function useText(fs: Fs | null, d: Doc | undefined): string | null {
  const [loaded, setLoaded] = useState<{ path: string; text: string } | null>(null);
  useEffect(() => {
    if (!fs || !d?.path || d.text !== null) return;
    const node = fs.nodes.get(d.path);
    if (!node) return;
    let on = true;
    void read(node)
      .then((text) => on && setLoaded({ path: node.path, text }))
      .catch(() => on && setLoaded({ path: node.path, text: "" }));
    return () => {
      on = false;
    };
  }, [fs, d?.path, d?.text]);
  if (!d) return null;
  if (d.text !== null) return d.text;
  return loaded?.path === d.path ? loaded.text : null;
}

function useTokens(text: string | null, lang: string | null): Token[][] | null {
  const [tokens, setTokens] = useState<{ text: string; lines: Token[][] } | null>(null);
  useEffect(() => {
    if (text === null) return;
    let on = true;
    // typing settles before the line is coloured again, as in Kate
    const t = setTimeout(() => void tokenize(text, lang).then((lines) => on && setTokens({ text, lines })), tokens ? 120 : 0);
    return () => {
      on = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, lang]);
  return tokens?.lines ?? null;
}

function lineCol(text: string, caret: number): { line: number; col: number } {
  const before = text.slice(0, caret);
  const line = before.split("\n").length;
  return { line, col: caret - before.lastIndexOf("\n") };
}

function Minimap({ lines, kt, dark, top, height, total, onJump }: { lines: Token[][] | null; kt: KateTheme; dark: boolean; top: number; height: number; total: number; onJump: (y: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c || !lines) return;
    const dpr = window.devicePixelRatio || 1;
    const h = c.clientHeight;
    c.width = 60 * dpr;
    c.height = h * dpr;
    const g = c.getContext("2d")!;
    g.scale(dpr, dpr);
    g.clearRect(0, 0, 60, h);
    const lh = Math.min(3, h / Math.max(1, lines.length));
    lines.forEach((line, i) => {
      let x = 2;
      for (const t of line) {
        for (const word of t.t.split(/(\s+)/)) {
          const w = word.length * 0.9;
          if (word.trim()) {
            g.fillStyle = styleOf(kt, t.s, dark).color ?? kt.styles.Normal["text-color"] ?? "#888";
            g.globalAlpha = 0.55;
            g.fillRect(x, i * lh, Math.max(0.5, w), Math.max(0.6, lh * 0.66));
          }
          x += w;
          if (x > 58) break;
        }
      }
    });
  }, [lines, kt, dark]);
  const scale = Math.min(3, height / Math.max(1, total));
  return (
    <div className="kate-minimap" onPointerDown={(e) => onJump((e.nativeEvent.offsetY / scale) * LINE - height / 2)} aria-hidden="true">
      <canvas ref={canvas} />
      <div className="kate-minimap-view" style={{ top: (top / LINE) * scale, height: Math.max(8, (height / LINE) * scale) }} />
    </div>
  );
}

function SidePanel({ panel, fs }: { panel: Exclude<Panel, null>; fs: Fs | null }) {
  const docs = useKate((s) => s.docs);
  const active = useKate((s) => s.active);
  const { activate, open } = useKate.getState();
  const text = useText(fs, docs[active]);
  if (panel === "documents")
    return (
      <ul className="kate-panel-list" aria-label="Documents">
        {docs.map((d, i) => (
          <li key={i}>
            <button type="button" className={i === active ? "current" : undefined} onClick={() => activate(i)}>
              {d.name}
              {d.modified ? " *" : ""}
            </button>
          </li>
        ))}
      </ul>
    );
  if (panel === "symbols") {
    // Kate's symbol viewer lists a Python file's classes and functions in order
    const symbols = (text ?? "")
      .split("\n")
      .map((l, i) => ({ m: /^(\s*)(def|class)\s+(\w+)/.exec(l), i }))
      .filter((x) => x.m);
    return (
      <ul className="kate-panel-list" aria-label="Symbols">
        {symbols.map(({ m, i }) => (
          <li key={i} style={{ paddingLeft: m![1].length * 3 }}>
            <span>{m![3]}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (panel === "git")
    return (
      <ul className="kate-panel-list" aria-label="Git">
        {(fs?.log ?? []).slice(0, 30).map((c) => (
          <li key={c.hash}>
            <span className="mono soft">{c.hash}</span> {c.subject}
          </li>
        ))}
      </ul>
    );
  const top = (fs?.children.get(REPO) ?? []).filter((n) => n.type === "file");
  return (
    <ul className="kate-panel-list" aria-label="Projects">
      {top.map((n: Node) => (
        <li key={n.path}>
          <button type="button" onClick={() => n.content !== undefined && open(n.path)}>
            <Icon name={fileIcon(n)} size={16} /> {n.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Editor({ fs, kt, dark, live }: { fs: Fs | null; kt: KateTheme; dark: boolean; live: boolean }) {
  const index = useKate((s) => s.active);
  const d = useKate((s) => s.docs[s.active]);
  const { edit, setCaret } = useKate.getState();
  const text = useText(fs, d);
  const lang = mode(d.name).lang;
  const tokens = useTokens(text, lang);
  const scroller = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const [view, setView] = useState({ top: 0, height: 600 });
  const lines = useMemo(() => (text ?? "").split("\n"), [text]);
  const longest = useMemo(() => Math.max(...lines.map((l) => l.length)), [lines]);
  const { line } = lineCol(text ?? "", d.caret);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setView({ top: el.scrollTop, height: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // a document opens at its top, its caret at the start
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0, left: 0 });
    if (area.current) area.current.setSelectionRange(d.caret, d.caret);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, d.path]);

  const style = (s: Token["s"]): CSSProperties => styleOf(kt, s, dark);
  const ed = kt.editor;

  return (
    <div className="kate-editor-row">
      <div
        ref={scroller}
        className="kate-editor"
        style={{ background: ed.BackgroundColor }}
        onScroll={(e) => setView({ top: e.currentTarget.scrollTop, height: e.currentTarget.clientHeight })}
      >
        <div className="kate-sheet" style={{ height: lines.length * LINE + 8, minWidth: `calc(52px + ${longest + 2}ch)` }}>
          <div className="kate-current" style={{ top: (line - 1) * LINE, background: ed.CurrentLine }} />
          <div className="kate-gutter" style={{ color: ed.LineNumbers, background: ed.IconBorder }} aria-hidden="true">
            {lines.map((_, i) => (
              <div key={i} style={i + 1 === line ? { color: ed.CurrentLineNumber } : undefined}>
                {i + 1}
              </div>
            ))}
          </div>
          <pre className="kate-code" aria-hidden="true" style={{ color: kt.styles.Normal["text-color"] }}>
            {tokens && tokens.length === lines.length
              ? tokens.map((l, i) => (
                  <div key={i}>
                    {l.map((t, j) =>
                      t.s === "Normal" ? (
                        t.t
                      ) : (
                        <span key={j} style={style(t.s)}>
                          {t.t}
                        </span>
                      ),
                    )}
                    {"\n"}
                  </div>
                ))
              : lines.map((l, i) => <div key={i}>{l + "\n"}</div>)}
          </pre>
          <textarea
            ref={area}
            className="kate-input"
            aria-label={`${d.name}, editor`}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            wrap="off"
            readOnly={text === null}
            tabIndex={live ? 0 : -1}
            value={text ?? ""}
            style={{ caretColor: kt.styles.Normal["text-color"], ["--sel" as string]: ed.TextSelection }}
            onChange={(e) => edit(index, e.target.value, e.target.selectionStart)}
            onSelect={(e) => setCaret(index, e.currentTarget.selectionStart)}
            onKeyDown={(e) => {
              // Soft Tabs: 4, as the status bar says
              if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.altKey) {
                e.preventDefault();
                const t = e.currentTarget;
                const at = t.selectionStart;
                const next = t.value.slice(0, at) + "    " + t.value.slice(t.selectionEnd);
                edit(index, next, at + 4);
                requestAnimationFrame(() => t.setSelectionRange(at + 4, at + 4));
              }
            }}
          />
        </div>
      </div>
      <Minimap
        lines={tokens}
        kt={kt}
        dark={dark}
        top={view.top}
        height={view.height}
        total={lines.length}
        onJump={(y) => scroller.current?.scrollTo({ top: Math.max(0, y) })}
      />
    </div>
  );
}

function ToolButton({ glyph, label, onClick, chevron }: { glyph: GlyphName; label: string; onClick?: () => void; chevron?: boolean }) {
  return (
    <button type="button" className="text-tool" disabled={!onClick} onClick={onClick}>
      <Glyph name={glyph} />
      <span>{label}</span>
      {chevron && <Glyph name="pan-down" />}
    </button>
  );
}

const SIDE: { id: Exclude<Panel, null>; glyph: GlyphName; label: string }[] = [
  { id: "documents", glyph: "view-list-text", label: "Documents" },
  { id: "symbols", glyph: "code-context", label: "Symbols" },
  { id: "git", glyph: "vcs-branch", label: "Git" },
  { id: "projects", glyph: "view-list-details", label: "Projects" },
];

/** Kate with my-kde's colour theme: one document open, the sidebar's buttons, the status bar. */
export function Kate({ live = true }: { live?: boolean }): ReactNode {
  const fs = useFs();
  const variant = useDesktop((s) => s.variant);
  const accent = useDesktop((s) => s.accent);
  const kt = theme(variant, accent).kate as KateTheme;
  const docs = useKate((s) => s.docs);
  const active = useKate((s) => s.active);
  const panel = useKate((s) => s.panel);
  const back = useKate((s) => s.back.length > 0);
  const forward = useKate((s) => s.forward.length > 0);
  const { newDoc, activate, close, goBack, goForward, togglePanel } = useKate.getState();
  const d = docs[active];
  const text = useText(fs, d);
  const { line, col } = lineCol(text ?? "", d.caret);
  const rel = d.path?.startsWith(REPO + "/") ? d.path.slice(REPO.length + 1).split("/") : null;

  return (
    <div className="kate" inert={!live}>
      <div className="kate-menubar" aria-hidden="true">
        {MENUS.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className="app-toolbar kate-toolbar" role="toolbar" aria-label="Main Toolbar">
        <ToolButton glyph="document-new" label="New" onClick={newDoc} />
        <ToolButton glyph="document-open" label="Open" chevron />
        <ToolButton glyph="document-save" label="Save" />
        <ToolButton glyph="document-save-as" label="Save As" />
        <ToolButton glyph="edit-undo" label="Undo" />
        <ToolButton glyph="edit-redo" label="Redo" />
      </div>
      <div className="kate-body">
        <nav className="kate-side" aria-label="Sidebar">
          {SIDE.map((b) => (
            <button
              key={b.id}
              type="button"
              className="tool side-tool"
              aria-label={b.label}
              title={b.label}
              aria-pressed={panel === b.id || (b.id === "documents" && panel === null)}
              onClick={() => togglePanel(b.id)}
            >
              <Glyph name={b.glyph} />
            </button>
          ))}
        </nav>
        {panel && (
          <aside className="kate-panel">
            <SidePanel panel={panel} fs={fs} />
          </aside>
        )}
        <div className="kate-main">
          <div className="kate-tabs">
            <button type="button" className="tool small" aria-label="Go back" disabled={!back} onClick={goBack}>
              <Glyph name="go-previous" />
            </button>
            <button type="button" className="tool small" aria-label="Go forward" disabled={!forward} onClick={goForward}>
              <Glyph name="go-next" />
            </button>
            <div className="kate-tablist" aria-label="Documents">
              {docs.map((doc, i) => (
                <div key={i} className={"kate-tab" + (i === active ? " current" : "")} onAuxClick={(e) => e.button === 1 && close(i)}>
                  <button type="button" className="kate-tab-name" aria-current={i === active ? "page" : undefined} onClick={() => activate(i)}>
                    <Icon name={doc.path ? fileIcon({ name: doc.name, type: "file" } as Node) : "text-plain"} size={16} />
                    <span>
                      {doc.name}
                      {doc.modified ? " *" : ""}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="tab-close"
                    aria-label={`Close ${doc.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      close(i);
                    }}
                  >
                    <Glyph name="window-close" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="tool small" aria-label="Split View" title="Split View" disabled>
              <Glyph name="view-split-left-right" />
            </button>
          </div>
          <div className="kate-crumbs" aria-label="Location">
            {rel ? (
              <>
                <span>…</span>
                {rel.slice(0, -1).map((p, i) => (
                  <span key={i}>
                    {p}
                    <Glyph name="pan-end" />
                  </span>
                ))}
                <Icon name={fileIcon({ name: d.name, type: "file" } as Node)} size={16} />
                <span>{d.name}</span>
              </>
            ) : (
              <span>{d.name}</span>
            )}
          </div>
          <Editor fs={fs} kt={kt} dark={variant === "dark"} live={live} />
        </div>
      </div>
      <div className="kate-status">
        <span className="status-item">
          <Glyph name="view-list-text" />
          Output
        </span>
        <span className="status-item">
          <Glyph name="dialog-warning" />
          Diagnostics
        </span>
        <span className="status-item">
          <Glyph name="edit-find" />
          Search
        </span>
        <span className="status-item">
          <Glyph name="view-grid" />
          Project
        </span>
        <span className="status-item">
          <Glyph name="utilities-terminal" />
          Terminal
        </span>
        <span className="status-fill" />
        {d.path && (
          <span className="status-item">
            <Glyph name="vcs-branch" />
            main
          </span>
        )}
        <span className="status-item">
          {line}:{col}
        </span>
        <span className="status-item">INSERT</span>
        <span className="status-item">en_US</span>
        <span className="status-item">Soft Tabs: 4</span>
        <span className="status-item">UTF-8</span>
        <span className="status-item">{mode(d.name).label}</span>
      </div>
    </div>
  );
}
