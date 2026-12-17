import { APPS, type AppId } from "../desktop/apps";
import { placeName } from "./Dolphin";
import { useDolphin } from "./dolphinStore";
import { useKate } from "./kateStore";
import { useKonsole } from "./konsoleStore";
import { title as konsoleTitle } from "./shell";

/** The window's title as the app sets it from what it shows. */
export function useTitle(app: AppId): string {
  const cwd = useKonsole((s) => s.cwd);
  const folder = useDolphin((s) => s.panes[s.active].path);
  const doc = useKate((s) => s.docs[s.active]);
  if (app === "konsole") return konsoleTitle(cwd);
  if (app === "kate") return `${doc.name}${doc.modified ? " *" : ""} — Kate`;
  if (app === "dolphin") return `${placeName(folder)} — Dolphin`;
  return APPS[app].title;
}
