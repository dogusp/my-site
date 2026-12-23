import { APPS, type AppId } from "../desktop/apps";
import { placeName } from "./Dolphin";
import { useDolphin } from "./dolphinStore";
import { useKate } from "./kateStore";
import { useKonsole } from "./konsoleStore";
import { useSettings } from "./settingsStore";
import { useFirefox } from "./firefoxStore";
import { tabTitle } from "./Firefox";
import { title as konsoleTitle } from "./shell";

/** Every window's title, as its app sets it from what it shows. */
export function useTitles(): (app: AppId) => string {
  const cwd = useKonsole((s) => s.cwd);
  const folder = useDolphin((s) => s.panes[s.active].path);
  const doc = useKate((s) => s.docs[s.active]);
  const page = useSettings((s) => s.page);
  const site = useFirefox((s) => s.url);
  return (app) => {
    if (app === "konsole") return konsoleTitle(cwd);
    if (app === "kate") return `${doc.name}${doc.modified ? " *" : ""} — Kate`;
    if (app === "dolphin") return `${placeName(folder)} — Dolphin`;
    if (app === "settings") return `${page} — System Settings`;
    if (app === "firefox") return `${tabTitle(site, null, location.origin)} — Mozilla Firefox`;
    return APPS[app].title;
  };
}

/** One window's title. */
export function useTitle(app: AppId): string {
  return useTitles()(app);
}
