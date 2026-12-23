import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { Glyph, type GlyphName } from "../desktop/Glyph";
import { Icon } from "../desktop/AppIcon";
import { CV_FILE, dolphinDate, fileIcon, HOME, humanSize, load, permissions, type Fs, type Node } from "../fs/fs";
import { openTerminal, parentOf, TRASH, useDolphin, type Pane } from "./dolphinStore";
import { openIn } from "./open";

/** The folder's name as Dolphin's title and tabs show it. */
export function placeName(path: string): string {
  if (path === TRASH) return "Trash";
  if (path === HOME) return "Home";
  if (path === "/") return "Root";
  return path.slice(path.lastIndexOf("/") + 1);
}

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

interface Row {
  node: Node;
  depth: number;
}

function rows(fs: Fs, pane: Pane, hidden: boolean): Row[] {
  const out: Row[] = [];
  const walk = (dir: string, depth: number) => {
    let list = fs.children.get(dir) ?? [];
    if (!hidden) list = list.filter((n) => !n.name.startsWith("."));
    if (depth === 0 && pane.filter) list = list.filter((n) => n.name.toLowerCase().includes(pane.filter.toLowerCase()));
    const sorted = [...list].sort(dolphinOrder);
    for (const n of sorted) {
      out.push({ node: n, depth });
      if (n.type === "dir" && pane.expanded.includes(n.path)) walk(n.path, depth + 1);
    }
  };
  if (pane.path !== TRASH) walk(pane.path, 0);
  return out;
}

/** Dolphin's default order: folders first, then files; in each, hidden ones first, then by name. */
export function dolphinOrder(a: Node, b: Node): number {
  if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
  const ha = a.name.startsWith(".");
  if (ha !== b.name.startsWith(".")) return ha ? -1 : 1;
  return natural.compare(a.name, b.name);
}
const natural = new Intl.Collator("en", { sensitivity: "base", numeric: true });

/** "8 folders, 9 files (241.2 KiB)", as Dolphin's status bar counts the folder it shows. */
export function summary(list: Node[]): string {
  const dirs = list.filter((n) => n.type === "dir").length;
  const files = list.filter((n) => n.type === "file");
  const bytes = files.reduce((a, n) => a + (n.size ?? 0), 0);
  const parts: string[] = [];
  if (dirs) parts.push(`${dirs} ${dirs === 1 ? "folder" : "folders"}`);
  if (files.length) parts.push(`${files.length} ${files.length === 1 ? "file" : "files"} (${humanSize(bytes)})`);
  return parts.join(", ");
}

function Tool({
  glyph,
  label,
  onClick,
  pressed,
  disabled,
}: {
  glyph: GlyphName;
  label: string;
  onClick?: () => void;
  pressed?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="tool"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled || !onClick}
      onClick={onClick}
    >
      <Glyph name={glyph} />
    </button>
  );
}

function View({ fs, index, live }: { fs: Fs | null; index: number; live: boolean }) {
  const pane = useDolphin((s) => s.panes[index]);
  const hidden = useDolphin((s) => s.hidden);
  const split = useDolphin((s) => s.split);
  const isActive = useDolphin((s) => s.active === index);
  const filterBar = useDolphin((s) => s.filterBar);
  const { go, select, toggleExpand, setActive, setFilter } = useDolphin.getState();
  const [typed, setTyped] = useState<string | null>(null);

  const list = fs ? rows(fs, pane, hidden) : [];
  const top = list.filter((r) => r.depth === 0).map((r) => r.node);

  function open(n: Node) {
    if (n.type === "dir") go(n.path, index);
    else if (n.path === CV_FILE) openIn("okular");
    else if (n.content !== undefined) openIn("kate", n.path);
  }

  function onKey(e: KeyboardEvent) {
    const at = list.findIndex((r) => r.node.path === pane.selected);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = list[Math.max(0, Math.min(list.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)))];
      if (next) select(next.node.path, index);
    } else if (e.key === "Enter" && at >= 0) {
      e.preventDefault();
      open(list[at].node);
    } else if (e.key === "ArrowRight" && at >= 0 && list[at].node.type === "dir" && !pane.expanded.includes(list[at].node.path)) {
      e.preventDefault();
      toggleExpand(list[at].node.path, index);
    } else if (e.key === "ArrowLeft" && at >= 0 && pane.expanded.includes(list[at].node.path)) {
      e.preventDefault();
      toggleExpand(list[at].node.path, index);
    }
  }

  const shown = pane.path === TRASH ? "trash:/" : pane.path.endsWith("/") ? pane.path : pane.path + "/";

  return (
    <section
      className={"dolphin-view" + (isActive && split ? " active" : "")}
      aria-label={`${split ? (index ? "Right pane" : "Left pane") : "Folder"}: ${placeName(pane.path)}`}
      onPointerDownCapture={() => setActive(index)}
    >
      <form
        className="pathbar"
        onSubmit={(e) => {
          e.preventDefault();
          if (typed === null) return;
          const t = typed.trim().replace(/^~/, HOME);
          const path = t === "trash:/" ? TRASH : t.replace(/\/+$/, "") || "/";
          if (path === TRASH || fs?.nodes.get(path)?.type === "dir") go(path, index);
          setTyped(null);
        }}
      >
        <label className="pathfield">
          <Icon name="folder" size={16} />
          <input
            aria-label="Location"
            value={typed ?? shown}
            spellCheck={false}
            onChange={(e) => setTyped(e.target.value)}
            onBlur={() => setTyped(null)}
            tabIndex={live ? 0 : -1}
          />
          <button type="button" className="tool small" aria-label="Clear" title="Clear" onClick={() => setTyped("")} tabIndex={live ? 0 : -1}>
            <Glyph name="edit-clear-locationbar-rtl" />
          </button>
        </label>
        <button type="submit" className="tool" aria-label="Go" title="Go" tabIndex={live ? 0 : -1}>
          <Glyph name="object-select" />
        </button>
      </form>
      {filterBar && isActive && (
        <div className="filterbar">
          <Glyph name="view-filter" />
          <input
            aria-label="Filter"
            placeholder="Filter…"
            value={pane.filter}
            onChange={(e) => setFilter(e.target.value)}
            autoFocus
          />
        </div>
      )}
      <div
        className="details"
        role="treegrid"
        aria-label={`${placeName(pane.path)} contents`}
        tabIndex={live ? 0 : -1}
        onKeyDown={onKey}
      >
        <div className="details-head" role="row">
          <span role="columnheader" className="col-name">
            Name
            <Glyph name="pan-up" />
          </span>
          <span role="columnheader" className="col-size">
            Size
          </span>
          <span role="columnheader" className="col-date">
            Modified
          </span>
          <span role="columnheader" className="col-perm">
            Permissions
          </span>
        </div>
        {list.map(({ node: n, depth }, i) => (
          <div
            key={n.path}
            role="row"
            aria-level={depth + 1}
            aria-selected={pane.selected === n.path}
            aria-expanded={n.type === "dir" ? pane.expanded.includes(n.path) : undefined}
            className={"details-row" + (i % 2 ? " alt" : "") + (pane.selected === n.path ? " selected" : "")}
            onClick={() => select(n.path, index)}
            onDoubleClick={() => open(n)}
          >
            <span role="gridcell" className="col-name" style={{ paddingLeft: 4 + depth * 16 }}>
              <span
                className="expander"
                onClick={(e) => {
                  e.stopPropagation();
                  if (n.type === "dir") toggleExpand(n.path, index);
                }}
              >
                {n.type === "dir" && <Glyph name={pane.expanded.includes(n.path) ? "pan-down" : "pan-end"} />}
              </span>
              <Icon name={fileIcon(n)} size={24} />
              <span className="name">{n.name}</span>
            </span>
            <span role="gridcell" className="col-size">
              {n.type === "file" ? humanSize(n.size ?? 0) : ""}
            </span>
            <span role="gridcell" className="col-date">
              {dolphinDate(n.mtime)}
            </span>
            <span role="gridcell" className="col-perm">
              {permissions(n)}
            </span>
          </div>
        ))}
        {fs && list.length === 0 && <p className="details-empty">{pane.path === TRASH ? "Trash is empty" : "Folder is empty"}</p>}
      </div>
      <div className="statusbar">{summary(top)}</div>
    </section>
  );
}

/** The places my-kde gives Dolphin, in its order; the ones this home has can be opened. */
const PLACES: { heading: string; places: { glyph: GlyphName; name: string; path?: string }[] }[] = [
  {
    heading: "Places",
    places: [
      { glyph: "user-home", name: "Home", path: HOME },
      { glyph: "user-desktop", name: "Desktop" },
      { glyph: "folder-documents", name: "Documents", path: `${HOME}/Documents` },
      { glyph: "folder-download", name: "Downloads", path: `${HOME}/Downloads` },
      { glyph: "folder-music", name: "Music" },
      { glyph: "folder-pictures", name: "Pictures" },
      { glyph: "folder-videos", name: "Videos" },
      { glyph: "user-trash", name: "Trash", path: TRASH },
    ],
  },
  { heading: "Remote", places: [{ glyph: "folder-network", name: "Network" }] },
  { heading: "Recent", places: [{ glyph: "document-open-recent", name: "Recent Files" }] },
];

function Places({ current }: { current: string }) {
  const go = useDolphin((s) => s.go);
  return (
    <nav className="places" aria-label="Places">
      {PLACES.map((s) => (
        <div key={s.heading} role="group" aria-label={s.heading}>
          <div className="places-head" aria-hidden="true">
            {s.heading}
          </div>
          {s.places.map(({ glyph, name, path }) => (
            <button
              key={name}
              type="button"
              className="place"
              aria-current={path === current ? "location" : undefined}
              aria-disabled={path ? undefined : true}
              onClick={path ? () => go(path) : undefined}
            >
              <Glyph name={glyph} />
              {name}
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}

/** Dolphin as my-kde sets it up: the places, details view, split, hidden files and previews shown. */
export function Dolphin({ live = true }: { live?: boolean }): ReactNode {
  const fs = useFs();
  const split = useDolphin((s) => s.split);
  const hidden = useDolphin((s) => s.hidden);
  const filterBar = useDolphin((s) => s.filterBar);
  const pane = useDolphin((s) => s.panes[s.active]);
  const { back, forward, go, toggleSplit, toggleHidden, toggleFilter } = useDolphin.getState();
  const parent = parentOf(pane.path);

  return (
    <div
      className="dolphin"
      inert={!live}
      onKeyDown={(e) => {
        if (e.altKey && e.key === "ArrowLeft") back();
        else if (e.altKey && e.key === "ArrowRight") forward();
        else if (e.altKey && e.key === "ArrowUp" && parent) go(parent);
        else if (e.key === "Backspace" && !(e.target instanceof HTMLInputElement)) back();
        else if (e.key === "F3") toggleSplit();
        else if (e.altKey && e.key === ".") toggleHidden();
        else if (e.ctrlKey && e.key === "i") toggleFilter();
        else return;
        e.preventDefault();
      }}
    >
      <div className="app-toolbar" role="toolbar" aria-label="Main Toolbar">
        <Tool glyph="go-previous" label="Back" onClick={pane.back.length ? back : undefined} />
        <Tool glyph="go-next" label="Forward" onClick={pane.forward.length ? forward : undefined} />
        <Tool glyph="go-up" label="Up" onClick={parent ? () => go(parent) : undefined} />
        <span className="tool-sep" />
        <Tool glyph="tab-new" label="New Tab" />
        <Tool glyph="folder-new" label="Create Folder…" />
        <span className="tool-sep" />
        <Tool glyph="edit-copy" label="Copy to Other View" />
        <Tool glyph="edit-move" label="Move to Other View" />
        <Tool glyph="edit-rename" label="Rename…" />
        <Tool glyph="user-trash" label="Move to Trash" />
        <span className="tool-sep" />
        <Tool glyph="edit-cut" label="Cut" />
        <Tool glyph="edit-copy" label="Copy" />
        <Tool glyph="edit-paste" label="Paste" />
        <span className="tool-sep" />
        <Tool glyph="visibility" label="Show Hidden Files" pressed={hidden} onClick={toggleHidden} />
        <Tool glyph="view-preview" label="Show Previews" pressed />
        <Tool glyph="view-filter" label="Filter" pressed={filterBar} onClick={toggleFilter} />
        <span className="tool-sep" />
        <Tool
          glyph="utilities-terminal"
          label="Open Terminal Here"
          onClick={pane.path === TRASH ? undefined : () => openTerminal(pane.path)}
        />
        <Tool glyph="view-split-left-right" label={split ? "Close Split" : "Split"} pressed={split} onClick={toggleSplit} />
        <Tool glyph="edit-find" label="Search" />
        <Tool glyph="application-menu" label="Menu" />
      </div>
      <div className="dolphin-main">
        <Places current={pane.path} />
        <div className={"dolphin-views" + (split ? " split" : "")}>
          <View fs={fs} index={0} live={live} />
          {split && <View fs={fs} index={1} live={live} />}
        </div>
      </div>
    </div>
  );
}
