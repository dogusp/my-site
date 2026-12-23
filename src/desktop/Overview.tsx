import { useEffect, useRef, useState } from "react";
import { APPS, searchApps, type AppId } from "./apps";
import { AppIcon } from "./AppIcon";
import { Glyph } from "./Glyph";
import { arrange } from "./overviewLayout";
import { DESKTOPS, useDesktop, workArea, type Win } from "./store";
import { WindowFrame } from "./Window";
import { useTitle, useTitles } from "../apps/titles";

function Thumb({ win, box, chosen }: { win: Win; box: ReturnType<typeof arrange>[number]; chosen: boolean }) {
  const title = useTitle(win.app);
  const { open, close } = useDesktop.getState();
  return (
    <div className={"overview-window" + (chosen ? " chosen" : "")} style={{ left: box.x, top: box.y, width: box.w, height: box.h }}>
      <div className="overview-shot" inert>
        <WindowFrame
          app={win.app}
          rect={{ x: 0, y: 0, w: box.w / box.scale, h: box.h / box.scale }}
          active={chosen}
          maximized={win.maximized}
          style={{ transform: `scale(${box.scale})` }}
        />
      </div>
      <span className="overview-label" aria-hidden="true">
        <AppIcon app={win.app} size={32} />
        <span>{title}</span>
      </span>
      <button
        type="button"
        className="overview-pick"
        aria-label={title}
        onClick={() => open(win.app)}
        onAuxClick={(e) => e.button === 1 && close(win.app)}
      />
      <button type="button" className="overview-close" aria-label={`Close ${APPS[win.app].name}`} onClick={() => close(win.app)}>
        <Glyph name="window-close" />
      </button>
    </div>
  );
}

/** A desktop's picture on the top row: its windows as plain shapes, where they stand. */
function Miniature({ index }: { index: number }) {
  const viewport = useDesktop((s) => s.viewport);
  const windows = useDesktop((s) => s.windows);
  const current = useDesktop((s) => s.desktop === index);
  const setDesktop = useDesktop((s) => s.setDesktop);
  const area = workArea(viewport);
  const pct = (n: number, of: number) => `${(n / of) * 100}%`;
  return (
    <button type="button" className="overview-desktop" aria-pressed={current} onClick={() => setDesktop(index)}>
      <span className="overview-mini" style={{ aspectRatio: `${viewport.w} / ${viewport.h}` }}>
        {windows
          .filter((w) => w.desktop === index && !w.minimized)
          .map((w) => {
            const r = w.maximized ? area : w.rect;
            return (
              <span
                key={w.app}
                style={{ left: pct(r.x, viewport.w), top: pct(r.y, viewport.h), width: pct(r.w, viewport.w), height: pct(r.h, viewport.h) }}
              />
            );
          })}
      </span>
      Desktop {index + 1}
    </button>
  );
}

/**
 * KWin's Overview (D49): Alt+W here, as a browser never gets the Meta key my-kde has it on. The desktops
 * on top, the search, the current desktop's windows side by side. The search filters the open windows
 * first; when none is left, it finds the apps, as KRunner does in KWin's.
 */
export function Overview() {
  const viewport = useDesktop((s) => s.viewport);
  const windows = useDesktop((s) => s.windows);
  const tasks = useDesktop((s) => s.tasks);
  const desktop = useDesktop((s) => s.desktop);
  const { setOverview, open } = useDesktop.getState();
  const titles = useTitles();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const q = query.trim().toLowerCase();
  const shown = tasks
    .map((a) => windows.find((w) => w.app === a)!)
    // a search looks through every desktop, as KWin's does
    .filter((w) => (q ? `${titles(w.app)} ${APPS[w.app].name}`.toLowerCase().includes(q) : w.desktop === desktop));
  const apps: AppId[] = q && !shown.length ? searchApps(q) : [];
  const picks: AppId[] = apps.length ? apps : shown.map((w) => w.app);
  const at = Math.min(index, Math.max(0, picks.length - 1));

  const area = workArea(viewport);
  const top = 132;
  const height = viewport.h - top - 18;
  const panel = { x: 0, y: 0, w: Math.round((height * viewport.w) / viewport.h), h: height };
  if (panel.w > viewport.w - 80) panel.w = viewport.w - 80;
  const boxes = arrange(
    shown.map((w) => (w.maximized ? area : w.rect)),
    panel,
  );

  return (
    <div
      className="overview"
      role="dialog"
      aria-modal="true"
      aria-label="Overview"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (query) setQuery("");
          else setOverview(false);
        } else if (q && (e.key === "ArrowDown" || e.key === "ArrowUp") && picks.length)
          setIndex((at + (e.key === "ArrowDown" ? 1 : -1) + picks.length) % picks.length);
        else return;
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={(e) => {
        // a click beside everything leaves, as in KWin's
        if (!(e.target as HTMLElement).closest("button, input, .overview-results")) setOverview(false);
      }}
    >
      <nav className="overview-desktops" aria-label="Desktops">
        {Array.from({ length: DESKTOPS }, (_, i) => (
          <Miniature key={i} index={i} />
        ))}
      </nav>
      <form
        className="overview-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q && picks[at]) open(picks[at]);
        }}
      >
        <Glyph name="edit-find" />
        <input
          ref={input}
          value={query}
          placeholder="Search…"
          aria-label="Search windows and apps"
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
        />
        {query && (
          <button
            type="button"
            className="tool small"
            aria-label="Clear"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
          >
            <Glyph name="edit-clear-locationbar-rtl" />
          </button>
        )}
      </form>
      {q && !shown.length ? (
        <div className="overview-results">
          <p>{apps.length ? "No matching windows" : "No matches"}</p>
          {apps.length > 0 && (
            <div className="overview-found">
              <span className="overview-kind">Applications</span>
              <div role="listbox" aria-label="Applications">
                {apps.map((a, i) => (
                  <div
                    key={a}
                    role="option"
                    aria-selected={i === at}
                    className="overview-row"
                    onPointerEnter={() => setIndex(i)}
                    onClick={() => open(a)}
                  >
                    <AppIcon app={a} size={16} />
                    {APPS[a].name}
                    <span>{APPS[a].generic}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="overview-panel" style={{ top, width: panel.w, height: panel.h }}>
          {shown.map((w, i) => (
            <Thumb key={w.app} win={w} box={boxes[i]} chosen={!!q && i === at} />
          ))}
        </div>
      )}
    </div>
  );
}
