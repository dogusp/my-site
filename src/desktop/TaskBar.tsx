import { useRef, useState } from "react";
import { APPS, type AppId } from "./apps";
import { AppIcon } from "./AppIcon";
import { Menu, useDismiss } from "./Menu";
import { useDesktop } from "./store";
import { useTitle } from "../apps/titles";

function Task({ app, onMenu }: { app: AppId; onMenu(x: number): void }) {
  const title = useTitle(app);
  const active = useDesktop((s) => s.active === app);
  const minimized = useDesktop((s) => !!s.windows.find((w) => w.app === app)?.minimized);
  const { taskClick, close } = useDesktop.getState();
  return (
    <button
      type="button"
      className={"task" + (active ? " active" : "") + (minimized ? " minimized" : "")}
      aria-label={title}
      aria-current={active || undefined}
      title={title === APPS[app].name ? title : `${title}\n${APPS[app].name}`}
      onClick={() => taskClick(app)}
      onAuxClick={(e) => e.button === 1 && close(app)}
      onContextMenu={(e) => {
        e.preventDefault();
        onMenu(e.currentTarget.getBoundingClientRect().left);
      }}
    >
      <span className="task-in">
        <AppIcon app={app} size={18} />
        <span className="task-title">{title}</span>
      </span>
    </button>
  );
}

/** A pill's own menu: minimise, maximise, close. */
function TaskMenu({ app, x, onClose }: { app: AppId; x: number; onClose(): void }) {
  const box = useRef<HTMLElement>(null);
  useDismiss(box, onClose);
  const win = useDesktop((s) => s.windows.find((w) => w.app === app));
  const { minimize, toggleMaximize, open, close } = useDesktop.getState();
  if (!win) return null;
  return (
    <nav ref={box} aria-label="Window actions">
      <Menu
        label={APPS[app].name}
        style={{ left: x, bottom: 37, minWidth: 180 }}
        onClose={onClose}
        items={[
          { text: win.minimized ? "Restore" : "Minimize", icon: "window-minimize", run: () => (win.minimized ? open(app) : minimize(app)) },
          { text: "Maximize", icon: win.maximized ? undefined : "window-maximize", toggle: win.maximized || undefined, run: () => toggleMaximize(app) },
          "-",
          { text: "Close", icon: "window-close", run: () => close(app) },
        ]}
      />
    </nav>
  );
}

/**
 * my-kde's task bar (src/plasmoids/org.mykde.tasks; D48): every open window a pill with its icon and
 * title, on a bar like the top one, in the order they were opened. A click goes to the window, or
 * minimizes the one in use; a middle click closes it; a right click has the window's three actions.
 */
export function TaskBar() {
  const tasks = useDesktop((s) => s.tasks);
  const [menu, setMenu] = useState<{ app: AppId; x: number } | null>(null);
  return (
    <>
      <nav className="bar task-bar" aria-label="Open windows">
        {tasks.map((app) => (
          <Task key={app} app={app} onMenu={(x) => setMenu({ app, x })} />
        ))}
      </nav>
      {menu && <TaskMenu key={menu.app} {...menu} onClose={() => setMenu(null)} />}
    </>
  );
}
