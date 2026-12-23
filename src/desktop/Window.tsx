import { createContext, useContext, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { APPS, type AppId } from "./apps";
import { Dolphin } from "../apps/Dolphin";
import { Kate } from "../apps/Kate";
import { Konsole } from "../apps/Konsole";
import { useTitle } from "../apps/titles";
import { MyKde } from "../apps/MyKde";
import { Settings } from "../apps/Settings";
import { WelcomeCenter } from "../apps/WelcomeCenter";
import { Okular } from "../apps/Okular";
import { Firefox } from "../apps/Firefox";
import { Glyph } from "./Glyph";
import { clampRect, MIN, useDesktop, workArea, type Rect } from "./store";

/** What an app shows inside its window. Each app's own view comes in its build step (B3 to B5). */
export function AppBody({ app, live = true }: { app: AppId; live?: boolean }): ReactNode {
  if (app === "konsole") return <Konsole live={live} />;
  if (app === "dolphin") return <Dolphin live={live} />;
  if (app === "kate") return <Kate live={live} />;
  if (app === "settings") return <Settings />;
  if (app === "mykde") return <MyKde />;
  if (app === "welcome") return <WelcomeCenter />;
  if (app === "okular") return <Okular />;
  if (app === "firefox") return <Firefox live={live} />;
  return null;
}

interface FrameProps {
  app: AppId;
  rect: Rect;
  active: boolean;
  maximized?: boolean;
  /** Handlers, for the live window; a thumbnail has none. */
  live?: {
    onTitlePointerDown(e: ReactPointerEvent): void;
    onTitleDoubleClick(): void;
    onResizePointerDown(e: ReactPointerEvent, edge: Edge): void;
    onFocus(): void;
    minimize(): void;
    maximize(): void;
    close(): void;
  };
  style?: React.CSSProperties;
}

type Edge = "l" | "r" | "b" | "bl" | "br";
const EDGES: Edge[] = ["l", "r", "b", "bl", "br"];

interface Frame {
  live?: FrameProps["live"];
  maximized?: boolean;
}
const FrameContext = createContext<Frame>({});

/** The minimize, maximize and close buttons, with Aurorae's glyphs: in the title bar, or in a CSD app's own. */
export function TitleButtons() {
  const { live, maximized } = useContext(FrameContext);
  return (
    <span className="titlebar-buttons" aria-hidden={live ? undefined : true}>
      <button type="button" aria-label="Minimize" title="Minimize" tabIndex={live ? 0 : -1} onClick={live?.minimize}>
        <Glyph name="window-minimize" />
      </button>
      <button
        type="button"
        aria-label={maximized ? "Restore" : "Maximize"}
        title={maximized ? "Restore" : "Maximize"}
        tabIndex={live ? 0 : -1}
        onClick={live?.maximize}
      >
        <Glyph name={maximized ? "window-restore" : "window-maximize"} />
      </button>
      <button type="button" aria-label="Close" title="Close" tabIndex={live ? 0 : -1} onClick={live?.close}>
        <Glyph name="window-close" />
      </button>
    </span>
  );
}

/** What a CSD app's own title area takes: the window's drag, and the double click that maximizes. */
export function useTitleHandlers() {
  const { live } = useContext(FrameContext);
  return { onPointerDown: live?.onTitlePointerDown, onDoubleClick: live?.onTitleDoubleClick };
}

/**
 * A window as my-kde's decoration draws it: no frame, no shadow, a 34 px title bar with round buttons and Aurorae's glyphs.
 * An app with client-side decorations (Firefox) draws its own and puts TitleButtons in it.
 */
export function WindowFrame({ app, rect, active, maximized, live, style }: FrameProps) {
  const title = useTitle(app);
  const csd = APPS[app].csd;
  return (
    <FrameContext.Provider value={{ live, maximized }}>
      <section
        className={"window" + (active ? " active" : "") + (maximized ? " maximized" : "") + (csd ? " csd" : "")}
        aria-label={APPS[app].name}
        style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, ...style }}
        onPointerDownCapture={live?.onFocus}
      >
        {!csd && (
          <div className="titlebar" onPointerDown={live?.onTitlePointerDown} onDoubleClick={live?.onTitleDoubleClick}>
            <span className="titlebar-text">{title}</span>
            <TitleButtons />
          </div>
        )}
        <div className="window-body">
          <AppBody app={app} live={!!live} />
        </div>
        {live &&
          EDGES.map((edge) => (
            <span key={edge} className={"resize " + edge} onPointerDown={(e) => live.onResizePointerDown(e, edge)} />
          ))}
      </section>
    </FrameContext.Provider>
  );
}

/** A live window: KWin's moves and resizes, focus on press, a double click on the title maximizes. */
export function Window({ app, z, highlight = false }: { app: AppId; z: number; highlight?: boolean }) {
  const win = useDesktop((s) => s.windows.find((w) => w.app === app));
  // the Force Quit window, while it is open, is the one in use
  const active = useDesktop((s) => s.active === app && !s.forceQuit);
  const viewport = useDesktop((s) => s.viewport);
  const area = workArea(viewport);
  const { focus, minimize, close, toggleMaximize, setRect } = useDesktop.getState();
  const drag = useRef<{ x: number; y: number; rect: Rect } | null>(null);
  if (!win) return null;

  const rect = win.maximized ? area : win.rect;

  function track(e: ReactPointerEvent, move: (dx: number, dy: number, start: Rect) => Rect) {
    if (e.button !== 0) return;
    e.preventDefault();
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, rect };
    const onMove = (ev: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      setRect(app, move(ev.clientX - d.x, ev.clientY - d.y, d.rect));
    };
    const onUp = () => {
      drag.current = null;
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", onUp);
      target.removeEventListener("pointercancel", onUp);
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
    target.addEventListener("pointercancel", onUp);
  }

  return (
    <WindowFrame
      app={app}
      rect={rect}
      active={active}
      maximized={win.maximized}
      style={{ zIndex: z, visibility: win.minimized && !highlight ? "hidden" : undefined }}
      live={{
        onFocus: () => focus(app),
        onTitleDoubleClick: () => toggleMaximize(app),
        onTitlePointerDown: (e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          if (win.maximized) {
            // dragging a maximized window restores it under the pointer, as KWin does
            const w = win.rect.w;
            const ratio = (e.clientX - area.x) / area.w;
            const start = { ...win.rect, x: Math.round(e.clientX - w * ratio), y: area.y };
            setRect(app, start);
            track(e, (dx, dy) => clampRect({ ...start, x: start.x + dx, y: start.y + dy }, area));
            drag.current = { x: e.clientX, y: e.clientY, rect: start };
            return;
          }
          track(e, (dx, dy, s) => clampRect({ ...s, x: s.x + dx, y: s.y + dy }, area));
        },
        onResizePointerDown: (e, edge) =>
          track(e, (dx, dy, s) => {
            let { x, w, h } = s;
            if (edge.includes("r")) w = Math.max(MIN.w, s.w + dx);
            if (edge.includes("l")) {
              w = Math.max(MIN.w, s.w - dx);
              x = s.x + s.w - w;
            }
            if (edge.includes("b")) h = Math.max(MIN.h, Math.min(s.h + dy, area.y + area.h - s.y));
            return { x, y: s.y, w, h };
          }),
        minimize: () => minimize(app),
        maximize: () => toggleMaximize(app),
        close: () => close(app),
      }}
    />
  );
}
