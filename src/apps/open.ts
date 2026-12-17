import type { AppId } from "../desktop/apps";
import { useDesktop } from "../desktop/store";

/** Openers the apps register: Dolphin a folder, Kate a file. */
const openers = new Map<AppId, (path: string) => void>();

export function onOpen(app: AppId, fn: (path: string) => void): void {
  openers.set(app, fn);
}

/** Opens an app, at a path if it takes one. */
export function openIn(app: AppId, path?: string): void {
  if (path) openers.get(app)?.(path);
  useDesktop.getState().open(app);
}
