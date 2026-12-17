import { useEffect, useState } from "react";
import { APPS } from "./apps";
import { AppIcon, Icon } from "./AppIcon";
import { Glyph } from "./Glyph";
import { DESKTOPS, useDesktop } from "./store";

/** The clock's text, as my-kde's clock draws it: "Thu 17 Dec · 12:10". */
export function clockParts(d: Date): { date: string; time: string } {
  const date = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" })
    .format(d)
    .replace(",", "");
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  return { date, time };
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const d = new Date();
      setNow(d);
      timer = window.setTimeout(tick, 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);
  const { date, time } = clockParts(now);
  return (
    <time className="clock" dateTime={now.toISOString()}>
      {date} <span style={{ color: "var(--muted)" }}>·</span> {time}
    </time>
  );
}

/** The bar: (without the dock, the launcher) desktop dots, the active app, the clock, the tray. */
export function TopBar() {
  const dock = useDesktop((s) => s.dock);
  const desktop = useDesktop((s) => s.desktop);
  const setDesktop = useDesktop((s) => s.setDesktop);
  const active = useDesktop((s) => s.active);
  const launcher = useDesktop((s) => s.launcher);
  const setLauncher = useDesktop((s) => s.setLauncher);
  const variant = useDesktop((s) => s.variant);
  const toggleVariant = useDesktop((s) => s.toggleVariant);

  return (
    <header className="bar">
      {!dock && (
        <button
          type="button"
          className="bar-launcher"
          aria-label="Application launcher"
          aria-expanded={launcher}
          title="Applications"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setLauncher(!launcher)}
        >
          <Icon name="org.mykde.launcher" size={32} />
        </button>
      )}
      <nav className="desktops" aria-label="Desktops">
        {Array.from({ length: DESKTOPS }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Desktop ${i + 1}`}
            aria-pressed={desktop === i}
            onClick={() => setDesktop(i)}
          />
        ))}
      </nav>
      {active && (
        <span className="active-app">
          <span className="active-app-line" aria-hidden="true" />
          <AppIcon app={active} size={18} />
          <span className="active-app-name">{APPS[active].name}</span>
        </span>
      )}
      <Clock />
      <span className="tray">
        <span className="tray-item" role="img" aria-label="Notifications: none">
          <Glyph name="notification-inactive" />
        </span>
        <button
          type="button"
          className="tray-item"
          aria-label={variant === "dark" ? "Switch to light" : "Switch to dark"}
          title={variant === "dark" ? "Switch to light" : "Switch to dark"}
          onClick={toggleVariant}
        >
          <Glyph name="brightness-high" />
        </button>
      </span>
    </header>
  );
}
