import { useEffect, useLayoutEffect, useState, type CSSProperties } from "react";
import { cssVars, theme } from "../theme/mykde";
import { AboutCard } from "./AboutCard";
import { Calendar, Notifications } from "./BarPopups";
import { ControlCenter, ScreenLight } from "./ControlCenter";
import { ForceQuit } from "./ForceQuit";
import { Lock } from "./Lock";
import { screenUrl, WallpaperLayer } from "./WallpaperLayer";
import { useDesktop } from "./store";
import { Overview } from "./Overview";
import { Switcher } from "./Switcher";
import { SystemMenu } from "./SystemMenu";
import { TaskBar } from "./TaskBar";
import { TopBar } from "./TopBar";
import { Window } from "./Window";
import "./desktop.css";

/**
 * The desktop's keys. The switcher (D12, D26): Alt+` steps forward, Alt+Shift+` back, letting go of Alt
 * chooses, Escape cancels. Alt+W opens Overview (D49), Alt+F1 the system menu, as in my-kde. Alt+Tab and
 * Meta stay the visitor's own.
 */
function useKeys() {
  useEffect(() => {
    const s = useDesktop.getState;
    const onDown = (e: KeyboardEvent) => {
      if (s().screen !== "on") return;
      if (e.altKey && e.code === "Backquote") {
        e.preventDefault();
        s().switcherStep(e.shiftKey ? -1 : 1);
      } else if (s().switcher && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        s().switcherStep(e.key === "ArrowRight" ? 1 : -1);
      } else if (s().switcher && e.key === "Escape") {
        e.preventDefault();
        s().switcherCancel();
      } else if (e.altKey && e.key === "F1") {
        e.preventDefault();
        s().setPopup(s().popup === "system" ? null : "system");
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyW") {
        e.preventDefault();
        s().setOverview(!s().overview);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === "Alt" && s().switcher) s().switcherCommit();
    };
    const onBlur = () => s().switcherCancel();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);
}

/** Sleep: the screen goes dark until the next key or move (D23). */
function Sleep() {
  const wake = useDesktop((s) => s.wake);
  useEffect(() => {
    // the move or key that put it to sleep does not wake it
    const t = window.setTimeout(() => {
      window.addEventListener("pointermove", wake, { once: true });
      window.addEventListener("keydown", wake, { once: true });
    }, 600);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("keydown", wake);
    };
  }, [wake]);
  return <div className="sleep" aria-label="Asleep: move the pointer or press a key" role="img" />;
}

export default function Desktop() {
  const variant = useDesktop((s) => s.variant);
  const accent = useDesktop((s) => s.accent);
  const windows = useDesktop((s) => s.windows);
  const desktop = useDesktop((s) => s.desktop);
  const overview = useDesktop((s) => s.overview);
  const forceQuit = useDesktop((s) => s.forceQuit);
  const switcher = useDesktop((s) => s.switcher);
  const screen = useDesktop((s) => s.screen);
  const popup = useDesktop((s) => s.popup);
  const wakeTo = useDesktop((s) => s.wakeTo);
  const [wallpaper] = useState(() => `url("${screenUrl()}")`);
  const setViewport = useDesktop((s) => s.setViewport);
  const shutDown = useDesktop((s) => s.shutDown);

  useLayoutEffect(() => {
    const measure = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    measure();
    // the opening layout is laid out for the visitor's screen, not the default one
    shutDown();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [setViewport, shutDown]);
  useKeys();
  // set once every listener is in place: the browser tests wait for it
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  // while the switcher is open only the chosen window shows, on top (KWin's highlight effect)
  const chosen = switcher ? switcher.list[switcher.index] : null;

  return (
    <div
      data-desktop
      data-ready={ready || undefined}
      className="desktop"
      style={{ ...cssVars(theme(variant, accent)), colorScheme: variant, "--wallpaper": wallpaper } as CSSProperties}
    >
      <WallpaperLayer />
      {/* Overview takes the screen: what is under it takes no keys or clicks until it closes */}
      <div className="workspace" inert={overview}>
        <AboutCard />
        {/* a stable DOM order (moving a node takes its focus away); the stack is the z-index */}
        {[...windows].sort((a, b) => a.app.localeCompare(b.app)).map((w) =>
          w.desktop !== desktop ? null : (
            <div
              key={w.app}
              style={chosen ? { visibility: w.app === chosen ? "visible" : "hidden" } : undefined}
            >
              <Window app={w.app} z={chosen === w.app ? 900 : windows.indexOf(w) + 1} highlight={chosen === w.app} />
            </div>
          ),
        )}
        <TopBar />
        <TaskBar />
        {forceQuit && <ForceQuit />}
        {popup === "system" && (
          <nav aria-label="System">
            <SystemMenu />
          </nav>
        )}
        {popup === "calendar" && <Calendar />}
        {popup === "notifications" && <Notifications />}
        {popup === "control" && <ControlCenter />}
      </div>
      {overview && <Overview />}
      <Switcher />
      {(screen === "locked" || (screen === "asleep" && wakeTo === "locked")) && <Lock />}
      {screen === "asleep" && <Sleep />}
      <ScreenLight />
    </div>
  );
}
