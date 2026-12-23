import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { APPS, RECENT_APPS } from "./apps";
import { AppIcon, Icon } from "./AppIcon";
import { Glyph } from "./Glyph";
import { useDismiss } from "./Menu";
import { useDesktop } from "./store";
import { NAME } from "../content/profile";
import { useSettings } from "../apps/settingsStore";
import { openIn } from "../apps/open";
import { CV_FILE, REPO } from "../fs/fs";

/** Recent Items › Documents: what the site has to read, in Kate and Okular. */
export const RECENT_DOCS = [
  { name: "build.py", icon: "text-x-python", open: () => openIn("kate", `${REPO}/tools/build.py`) },
  { name: "README.md", icon: "text-markdown", open: () => openIn("kate", `${REPO}/README.md`) },
  { name: CV_FILE.slice(CV_FILE.lastIndexOf("/") + 1), icon: "application-pdf", open: () => openIn("okular") },
];

interface Row {
  text: string;
  icon?: ReactNode;
  note?: string;
  /** Opens Recent Items in place instead of doing something. */
  sub?: boolean;
  run?: () => void;
}
type Line = Row | { heading: string } | "-";

/**
 * my-kde's system menu (src/plasmoids/org.mykde.launcher; D48): the mark at the bar's left end opens it,
 * and Alt+F1. Arrows move, Enter opens, Right and Left open and close Recent Items. Two rows differ from
 * my-kde's: Overview, the way to it without the Meta key (D49), and About This Site in place of the
 * computer; Discover is not there, as there is nothing to install.
 */
export function SystemMenu() {
  const box = useRef<HTMLDivElement>(null);
  const [recent, setRecent] = useState(false);
  const [current, setCurrent] = useState(-1);
  const s = useDesktop.getState();
  useDismiss(box, () => s.setPopup(null));
  useEffect(() => box.current?.focus({ preventScroll: true }), []);

  const lines: Line[] = [
    {
      text: "About This Site",
      run: () => {
        useSettings.getState().go("About this site");
        openIn("settings");
      },
    },
    "-",
    { text: "System Settings…", run: () => openIn("settings") },
    { text: "Overview", note: "Alt+W", run: () => s.setOverview(true) },
    "-",
    { text: "Recent Items", sub: true },
    ...(recent
      ? [
          { heading: "Applications" },
          ...RECENT_APPS.map((a): Row => ({ text: APPS[a].name, icon: <AppIcon app={a} size={16} />, run: () => openIn(a) })),
          { heading: "Documents" },
          ...RECENT_DOCS.map((d): Row => ({ text: d.name, icon: <Icon name={d.icon} size={16} />, run: d.open })),
        ]
      : []),
    "-",
    { text: "Force Quit…", run: () => s.setForceQuit(true) },
    "-",
    { text: "Sleep", run: s.sleep },
    { text: "Restart…", run: s.shutDown },
    { text: "Shut Down…", run: s.shutDown },
    "-",
    { text: "Lock Screen", run: s.lock },
    { text: `Log Out ${NAME}…`, run: s.logOut },
  ];
  const at = lines.map((l, i) => (typeof l === "object" && "text" in l ? i : -1)).filter((i) => i >= 0);
  const subAt = lines.findIndex((l) => typeof l === "object" && "sub" in l && l.sub);

  function activate(i: number) {
    const l = lines[i];
    if (typeof l !== "object" || !("text" in l)) return;
    if (l.sub) {
      setRecent(!recent);
      return;
    }
    s.setPopup(null);
    l.run?.();
  }
  function onKey(e: KeyboardEvent) {
    const now = at.indexOf(current);
    if (e.key === "ArrowDown") setCurrent(at[(now + 1) % at.length]);
    else if (e.key === "ArrowUp") setCurrent(at[now < 0 ? at.length - 1 : (now - 1 + at.length) % at.length]);
    else if (e.key === "ArrowRight" && current === subAt) setRecent(true);
    else if (e.key === "ArrowLeft" && recent) {
      setRecent(false);
      setCurrent(subAt);
    } else if (e.key === "Enter" || e.key === " ") activate(current);
    else if (e.key === "Tab") s.setPopup(null);
    else return;
    e.preventDefault();
  }

  return (
    <div
      ref={box}
      className="popup system-menu"
      role="menu"
      aria-label="System menu"
      aria-activedescendant={current >= 0 ? `system-item-${current}` : undefined}
      tabIndex={-1}
      onKeyDown={onKey}
    >
      {lines.map((l, i) => {
        if (l === "-") return <div key={i} className="system-gap" role="separator" />;
        if ("heading" in l)
          return (
            <div key={i} className="system-heading" role="presentation">
              {l.heading}
            </div>
          );
        return (
          <div
            key={i}
            id={`system-item-${i}`}
            className={"system-row" + (l.icon ? " indent" : "") + (i === current ? " current" : "")}
            role="menuitem"
            aria-expanded={l.sub ? recent : undefined}
            onPointerEnter={() => setCurrent(i)}
            onClick={() => activate(i)}
          >
            {l.icon}
            <span className="menu-text">{l.text}</span>
            {l.note && <kbd>{l.note}</kbd>}
            {l.sub && <Glyph name={recent ? "pan-down" : "pan-end"} />}
          </div>
        );
      })}
    </div>
  );
}
