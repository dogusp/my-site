import { useEffect, useRef, useState } from "react";
import { ALL, APPS, PINNED, type AppId } from "./apps";
import { AppIcon, Icon } from "./AppIcon";
import { Glyph } from "./Glyph";
import { useDesktop } from "./store";
import { openIn } from "../apps/open";
import { HOME, resolve } from "../fs/fs";

/** The launcher's Recent list: files of the my-kde repository, which Kate opens (B5). */
export const RECENT = [
  { name: "README.md", where: "~/my-kde", icon: "text-markdown" },
  { name: "CHANGELOG.md", where: "~/my-kde", icon: "text-markdown" },
  { name: "my-kde.json", where: "~/my-kde/palette", icon: "application-json" },
  { name: "build.py", where: "~/my-kde/tools", icon: "text-x-python" },
  { name: "install.sh", where: "~/my-kde", icon: "application-x-shellscript" },
];

type Page = "home" | "all";

/** What a search finds: apps by name or generic name. Files join when the file system does (B5). */
export function search(query: string): AppId[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return ALL.filter((a) => (APPS[a].name + " " + APPS[a].generic).toLowerCase().includes(q));
}

/** my-kde's launcher (src/plasmoids/org.mykde.launcher), as drawn in S3. */
export function Launcher() {
  const dock = useDesktop((s) => s.dock);
  const setLauncher = useDesktop((s) => s.setLauncher);
  const open = useDesktop((s) => s.open);
  const lock = useDesktop((s) => s.lock);
  const sleep = useDesktop((s) => s.sleep);
  const shutDown = useDesktop((s) => s.shutDown);
  const [page, setPage] = useState<Page>("home");
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => input.current?.focus(), []);

  // a press anywhere else closes it, as a Plasma popup closes on focus loss
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setLauncher(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [setLauncher]);

  const found = search(query);
  const rows: AppId[] = query ? found : page === "all" ? ALL : [];

  return (
    <div
      ref={box}
      className="popup launcher"
      role="dialog"
      aria-label="Applications"
      style={{ left: dock ? 52 : 0 }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          setLauncher(false);
        }
      }}
    >
      <div className="launcher-body">
        <input
          ref={input}
          className="launcher-search"
          type="search"
          value={query}
          placeholder="Search apps, files, settings"
          aria-label="Search apps, files, settings"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && found[0]) open(found[0]);
          }}
        />
        {!query && page === "home" && (
          <div className="launcher-page">
            <div className="launcher-head">
              <span className="heading">Pinned</span>
              <button type="button" className="text-button" onClick={() => setPage("all")}>
                All apps
              </button>
            </div>
            <div className="tiles">
              {PINNED.map((app) => (
                <button key={app} type="button" className="tile" aria-label={APPS[app].name} onClick={() => open(app)}>
                  <AppIcon app={app} size={48} />
                  <span>{APPS[app].tile}</span>
                </button>
              ))}
            </div>
            <span className="heading" style={{ marginTop: 8, height: 24, display: "flex", alignItems: "center" }}>
              Recent
            </span>
            <div className="rows">
              {RECENT.map((f) => (
                <button
                  key={f.name}
                  type="button"
                  className="row"
                  onClick={() => openIn("kate", resolve(HOME, `${f.where}/${f.name}`))}
                >
                  <Icon name={f.icon} size={22} />
                  <span className="row-name">{f.name}</span>
                  <span className="row-note">{f.where}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {(query || page === "all") && (
          <div className="launcher-page">
            {!query && (
              <div className="launcher-head">
                <span className="heading">All apps</span>
                <button type="button" className="text-button" onClick={() => setPage("home")}>
                  Pinned
                </button>
              </div>
            )}
            <div className="rows">
              {rows.map((app, i) => (
                <button
                  key={app}
                  type="button"
                  className={"row" + (query && i === 0 ? " current" : "")}
                  onClick={() => open(app)}
                >
                  <AppIcon app={app} size={22} />
                  <span className="row-name">{APPS[app].name}</span>
                  <span className="row-note">{query ? APPS[app].generic : APPS[app].note}</span>
                  <span className="pin" role="img" aria-label="Pinned">
                    <Glyph name="view-pin" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
        <span className="launcher-line" />
        <div className="launcher-foot">
          <span className="face" aria-hidden="true">
            D
          </span>
          <span className="user">Dogus Peynirci</span>
          <button type="button" className="icon-button" aria-label="Lock" title="Lock" onClick={lock}>
            <Glyph name="system-lock-screen" />
          </button>
          <button type="button" className="icon-button" aria-label="Sleep" title="Sleep" onClick={sleep}>
            <Glyph name="system-suspend" />
          </button>
          <button type="button" className="icon-button" aria-label="Shut down" title="Shut down" onClick={shutDown}>
            <Glyph name="system-shutdown" />
          </button>
        </div>
      </div>
    </div>
  );
}
