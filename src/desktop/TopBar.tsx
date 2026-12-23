import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { appMenu, menuTitles } from "../apps/appMenus";
import { APPS, type AppId } from "./apps";
import { AppIcon, useIconsAhead } from "./AppIcon";
import { Glyph, type GlyphName } from "./Glyph";
import { Menu, useDismiss } from "./Menu";
import { RECENT_DOCS } from "./SystemMenu";
import { DESKTOPS, useDesktop, type Popup } from "./store";

/** The clock's text, as my-kde's clock draws it: "Thu 17 Dec · 12:10". */
export function clockParts(d: Date): { date: string; time: string } {
  const date = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" })
    .format(d)
    .replace(",", "");
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  return { date, time };
}

/** The clock: a button that opens the month calendar (D32). */
function Clock() {
  const popup = useDesktop((s) => s.popup);
  const setPopup = useDesktop((s) => s.setPopup);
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
  const open = popup === "calendar";
  return (
    <button
      type="button"
      className="clock"
      aria-expanded={open}
      aria-haspopup="dialog"
      // the press that opened it must not count as a press outside it
      onPointerDown={(e) => e.stopPropagation()}
      onClick={() => setPopup(open ? null : "calendar")}
    >
      <time dateTime={now.toISOString()}>
        {date} · {time}
      </time>
    </button>
  );
}

/** The active app's name and its menus, Plasma's Global Menu (D51): a press opens one, the pointer or the arrows go along. */
function ActiveApp({ app }: { app: AppId }) {
  const menu = useDesktop((s) => s.menu);
  const setMenu = useDesktop((s) => s.setMenu);
  const titles = menuTitles(app);
  const box = useRef<HTMLSpanElement>(null);
  const [left, setLeft] = useState(0);
  useDismiss(box, () => useDesktop.getState().menu !== null && setMenu(null));
  useLayoutEffect(() => {
    const button = menu && box.current?.querySelector<HTMLElement>(`[data-menu="${menu}"]`);
    if (button) setLeft(button.getBoundingClientRect().left);
  }, [menu]);
  const side = (by: 1 | -1) => setMenu(titles[(titles.indexOf(menu!) + by + titles.length) % titles.length]);
  return (
    <span className="active-app" ref={box}>
      <span className="bar-line" aria-hidden="true" />
      <AppIcon app={app} size={18} />
      <span className="active-app-name">{APPS[app].name}</span>
      {titles.length > 0 && (
        <span className="app-menus" role="menubar" aria-label={`${APPS[app].name} menus`}>
          {titles.map((t) => (
            <button
              key={t}
              type="button"
              role="menuitem"
              data-menu={t}
              aria-haspopup="menu"
              aria-expanded={menu === t}
              onClick={() => setMenu(menu === t ? null : t)}
              onPointerEnter={() => menu !== null && menu !== t && setMenu(t)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowDown") return;
                e.preventDefault();
                setMenu(t);
              }}
            >
              {t}
            </button>
          ))}
        </span>
      )}
      {menu && titles.includes(menu) && (
        <Menu key={menu} label={menu} items={appMenu(app, menu)} style={{ left, top: 37 }} onClose={() => setMenu(null)} onSide={side} />
      )}
    </span>
  );
}

/** A button of the bar that opens a popup under it. */
function BarButton({ popup: own, label, glyph, className }: { popup: Exclude<Popup, null>; label: string; glyph: GlyphName; className: string }) {
  const open = useDesktop((s) => s.popup === own);
  const setPopup = useDesktop((s) => s.setPopup);
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      title={label}
      aria-expanded={open}
      aria-haspopup={own === "system" ? "menu" : "dialog"}
      // the press that opened it must not count as a press outside it
      onPointerDown={(e) => e.stopPropagation()}
      onClick={() => setPopup(open ? null : own)}
    >
      <Glyph name={glyph} size={own === "system" ? 17 : 16} />
    </button>
  );
}

/** What the system menu's Recent Items show. */
const MENU_ICONS = [...Object.values(APPS).flatMap((a) => a.icon ?? []), ...RECENT_DOCS.map((d) => d.icon)];

/** The bar (S10): the system menu, the desktop dots, the active app and its menus; the bell, the Control Center, the clock. */
export function TopBar() {
  const desktop = useDesktop((s) => s.desktop);
  const setDesktop = useDesktop((s) => s.setDesktop);
  const windows = useDesktop((s) => s.windows);
  const active = useDesktop((s) => s.active);
  const dnd = useDesktop((s) => s.dnd);
  useIconsAhead(MENU_ICONS);

  return (
    <header className="bar">
      <BarButton popup="system" label="System menu" glyph="my-kde-mark" className="bar-button bar-mark" />
      <span className="bar-line" aria-hidden="true" />
      <nav className="desktops" aria-label="Desktops">
        {Array.from({ length: DESKTOPS }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Desktop ${i + 1}`}
            aria-pressed={desktop === i}
            className={windows.some((w) => w.desktop === i) ? "busy" : undefined}
            onClick={() => setDesktop(i)}
          />
        ))}
      </nav>
      {active && <ActiveApp key={active} app={active} />}
      <span className="tray">
        <BarButton
          popup="notifications"
          label="Notifications"
          glyph={dnd ? "notifications-disabled" : "notification-inactive"}
          className="bar-button"
        />
        <BarButton popup="control" label="Control Center" glyph="my-kde-control-center" className="bar-button" />
        <Clock />
      </span>
    </header>
  );
}
