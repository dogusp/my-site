import { useEffect, useRef, useState } from "react";
import { APPS, type AppId } from "./apps";
import { AppIcon } from "./AppIcon";
import { Glyph } from "./Glyph";
import { useDesktop } from "./store";

const SIZE = { w: 396, h: 360 };

/**
 * my-kde's Force Quit window (src/plasmoids/org.mykde.launcher, ForceQuit.qml): the running apps, a row
 * each; it asks before it kills. On the site an app that is force quit closes and forgets what it held.
 */
export function ForceQuit() {
  const windows = useDesktop((s) => s.windows);
  const viewport = useDesktop((s) => s.viewport);
  const { close, setForceQuit } = useDesktop.getState();
  const [chosen, setChosen] = useState<AppId | null>(null);
  const [asking, setAsking] = useState<AppId | null>(null);
  const [at, setAt] = useState({ x: Math.round((viewport.w - SIZE.w) / 2), y: Math.round((viewport.h - SIZE.h) / 2) });
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => list.current?.focus(), []);
  const apps = windows.map((w) => w.app).sort((a, b) => APPS[a].name.localeCompare(APPS[b].name));
  const current = chosen && apps.includes(chosen) ? chosen : null;
  const asked = asking && apps.includes(asking) ? asking : null;

  // the button that was pressed goes away with the question; the keys go back to the list
  function answer(quit: AppId | null) {
    if (quit) close(quit);
    setAsking(null);
    list.current?.focus();
  }
  function step(by: number) {
    if (!apps.length) return;
    const i = current ? apps.indexOf(current) : by > 0 ? -1 : apps.length;
    setChosen(apps[Math.max(0, Math.min(apps.length - 1, i + by))]);
  }

  return (
    <section
      className="window active force-quit"
      role="dialog"
      aria-label="Force Quit Applications"
      style={{ left: at.x, top: at.y, width: SIZE.w, height: SIZE.h }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setForceQuit(false);
      }}
    >
      <div
        className="titlebar"
        onPointerDown={(e) => {
          if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
          const bar = e.currentTarget;
          bar.setPointerCapture(e.pointerId);
          const from = { x: e.clientX - at.x, y: e.clientY - at.y };
          const move = (m: PointerEvent) =>
            setAt({
              x: Math.min(viewport.w - 80, Math.max(80 - SIZE.w, m.clientX - from.x)),
              y: Math.min(viewport.h - 70, Math.max(36, m.clientY - from.y)),
            });
          const up = () => {
            bar.removeEventListener("pointermove", move);
            bar.removeEventListener("pointerup", up);
            bar.removeEventListener("pointercancel", up);
          };
          bar.addEventListener("pointermove", move);
          bar.addEventListener("pointerup", up);
          bar.addEventListener("pointercancel", up);
        }}
      >
        <span className="titlebar-text">Force Quit Applications</span>
        <span className="titlebar-buttons">
          <button type="button" aria-label="Close" title="Close" onClick={() => setForceQuit(false)}>
            <Glyph name="window-close" />
          </button>
        </span>
      </div>
      <div className="force-quit-body">
        <p>If an app does not respond for a while, choose its name and click Force Quit.</p>
        <div
          ref={list}
          className="force-quit-list"
          role="listbox"
          aria-label="Running apps"
          tabIndex={0}
          aria-activedescendant={current ? `force-${current}` : undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              step(e.key === "ArrowDown" ? 1 : -1);
            } else if (e.key === "Enter" && current) {
              // the press that asks must not also answer the question
              e.preventDefault();
              setAsking(current);
            }
          }}
        >
          {apps.map((a) => (
            <div
              key={a}
              id={`force-${a}`}
              role="option"
              aria-selected={a === current}
              className="force-quit-row"
              onClick={() => setChosen(a)}
              onDoubleClick={() => setAsking(a)}
            >
              <AppIcon app={a} size={22} />
              {APPS[a].name}
            </div>
          ))}
        </div>
        {asked ? (
          <div className="force-quit-foot">
            <span role="alert">Force {APPS[asked].name} to quit? Anything unsaved in it is lost.</span>
            <button type="button" className="button" onClick={() => answer(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="button"
              autoFocus
              onClick={() => answer(asked)}
            >
              Force Quit
            </button>
          </div>
        ) : (
          <div className="force-quit-foot">
            <button type="button" className="button" disabled={!current} onClick={() => setAsking(current)}>
              Force Quit
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
