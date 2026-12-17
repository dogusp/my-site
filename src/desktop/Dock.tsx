import { APPS, PINNED, type AppId } from "./apps";
import { AppIcon, Icon } from "./AppIcon";
import { useDesktop } from "./store";
import { openIn } from "../apps/open";
import { TRASH } from "../apps/Dolphin";
import { HOME } from "../fs/fs";

/** The Dock edition's dock: the launcher first, the pinned and open apps, then Downloads and the trash. */
export function Dock() {
  const windows = useDesktop((s) => s.windows);
  const active = useDesktop((s) => s.active);
  const desktop = useDesktop((s) => s.desktop);
  const launcher = useDesktop((s) => s.launcher);
  const setLauncher = useDesktop((s) => s.setLauncher);
  const dockClick = useDesktop((s) => s.dockClick);

  const apps: AppId[] = [...PINNED, ...windows.map((w) => w.app).filter((a) => !PINNED.includes(a))];

  return (
    <nav className="dock" aria-label="Dock">
      <button
        type="button"
        className="dock-item"
        aria-label="Application launcher"
        aria-expanded={launcher}
        title="Applications"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => setLauncher(!launcher)}
      >
        <Icon name="org.mykde.launcher" size={32} />
      </button>
      {apps.map((app) => {
        const w = windows.find((x) => x.app === app);
        const isActive = active === app && w?.desktop === desktop && !w.minimized;
        return (
          <button
            key={app}
            type="button"
            className="dock-item"
            aria-label={APPS[app].name}
            aria-current={isActive ? "true" : undefined}
            title={APPS[app].name}
            onClick={() => dockClick(app)}
          >
            <span className={"dock-mark" + (isActive ? " active" : w ? " open" : "")} />
            <AppIcon app={app} size={32} />
          </button>
        );
      })}
      <span className="dock-line" />
      <button type="button" className="dock-item" aria-label="Downloads" title="Downloads" onClick={() => openIn("dolphin", `${HOME}/Downloads`)}>
        <Icon name="folder-download-stack" size={32} />
      </button>
      <button type="button" className="dock-item" aria-label="Trash" title="Trash" onClick={() => openIn("dolphin", TRASH)}>
        <Icon name="user-trash" size={32} />
      </button>
    </nav>
  );
}
