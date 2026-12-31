/**
 * What a visitor can install, read from the names of a release's files (D81). Every app follows the same rule, so a
 * new release, or a new app, gets its links without a change here. What a visitor has no use for is left out.
 */
import type { Project, Release } from "./projects.ts";

export interface File {
  name: string;
  /** As GitHub writes it: "31 MB". */
  size: string;
}

export const SYSTEMS = { windows: "Windows", macos: "macOS", linux: "Linux" } as const;
export type System = keyof typeof SYSTEMS;

export interface Download {
  /** One, or the packages that belong together. */
  files: File[];
  /** Who takes this one, where a system has several. */
  label: string;
  /** Its kind: ".rpm". */
  ending: string;
}

/** By the end of the name. The first of a system is the one most visitors want. */
const KINDS: { end: RegExp; system: System; label: (name: string, rpm: string) => string }[] = [
  { end: /\.(exe|msi)$/i, system: "windows", label: () => "Windows" },
  { end: /\.(dmg|pkg)$/i, system: "macos", label: () => "macOS" },
  { end: /\.deb$/i, system: "linux", label: (n) => { const d = /(debian|ubuntu)[-_.]?(\d+(?:\.\d+)?)/i.exec(n); return d ? `${d[1][0].toUpperCase()}${d[1].slice(1).toLowerCase()} ${d[2]}` : "Debian, Ubuntu"; } },
  { end: /\.rpm$/i, system: "linux", label: (n, rpm) => (/\.fc\d+\./.test(n) ? "Fedora" : /suse/i.test(n) ? "openSUSE" : rpm) },
  { end: /\.flatpak$/i, system: "linux", label: () => "Flatpak" },
  { end: /\.appimage$/i, system: "linux", label: () => "AppImage" },
];
const NOT_AN_APP = /\.src\.rpm$|[-_.](debuginfo|debugsource|dbgsym|sources?)[-_.]/i;
const ARM = /[-_.](aarch64|arm64)[-_.]/i;

/** `rpm`: whose an .rpm is that does not say it in its name; openSUSE's never do. */
export function downloads(files: File[] = [], rpm = "RPM"): Partial<Record<System, Download[]>> {
  const out: Partial<Record<System, Download[]>> = {};
  for (const k of KINDS)
    for (const file of files) {
      const ending = k.end.exec(file.name)?.[0];
      if (!ending || NOT_AN_APP.test(file.name)) continue;
      const label = k.label(file.name, rpm) + (ARM.test(file.name) ? ", ARM" : "");
      const list = (out[k.system] ??= []);
      const same = list.find((d) => d.label === label && d.ending === ending);
      if (same) same.files.push(file);
      else list.push({ files: [file], ending, label });
    }
  return out;
}

export const systemsOf = (d: ReturnType<typeof downloads>) => (Object.keys(SYSTEMS) as System[]).filter((s) => d[s]);

/** Built from its parts, so that no list of files can send a visitor anywhere but to the project's release. */
export const urlOf = (p: Project, r: Release, d: Download) =>
  // packages that belong together are taken from the release's own page
  d.files.length > 1 ? `https://github.com/dogusp/${p.repo}/releases/tag/${encodeURIComponent(r.version)}` : fileUrl(p, r, d.files[0]);
export const fileUrl = (p: Project, r: Release, f: File) => `https://github.com/dogusp/${p.repo}/releases/download/${encodeURIComponent(r.version)}/${encodeURIComponent(f.name)}`;

/** The visitor's system; a phone, or one nobody knows, is none. */
export function systemIn(agent: string): System | null {
  if (/android|iphone|ipad|ipod|cros/i.test(agent)) return null;
  return /windows/i.test(agent) ? "windows" : /mac/i.test(agent) ? "macos" : /linux|x11/i.test(agent) ? "linux" : null;
}
