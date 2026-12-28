/** The projects (Build, D54). Versions are those known when this was written; the Worker keeps them fresh (D59). */
export interface Project {
  name: string;
  /** Its repository on GitHub, and its page's address here. */
  repo: string;
  /** The name it had until December 2026 (D66). */
  was: string;
  text: string;
  kind: string;
  stack: string;
  release?: Release;
  /** Without a release: how far it is, and what it is meant to do, both from its README or roadmap. */
  status?: string;
  plan?: string[];
}

export interface Release {
  version: string;
  /** The day it came out, ISO. */
  date: string;
  /** From the release's own notes; shown only while this is the latest version. */
  news: string[];
}

export const PROJECTS: Project[] = [
  {
    name: "Asya KDE",
    repo: "asya-kde",
    was: "my-kde",
    kind: "Desktop theme",
    stack: "Python",
    text: "A KDE Plasma 6 theme for long days at the screen.",
    release: {
      version: "v3.0.0",
      date: "2026-12-28",
      news: ["A second install in a row no longer writes the app files again"],
    },
  },
  {
    name: "Asya Mail",
    repo: "asya-mail",
    was: "my-mail",
    kind: "Mail and calendar",
    stack: "Rust and Qt Quick",
    text: "Mail, calendar and contacts, on your own computer.",
    release: {
      version: "v1.1.0",
      date: "2026-12-28",
      news: ["A security fix for the keyring connection on Linux"],
    },
  },
  {
    name: "Asya Connect", repo: "asya-connect", was: "my-cm", kind: "Connection manager", stack: "Rust", text: "A connection manager for SSH, RDP and VNC.",
    status: "Early development. The pictures show its design.",
  },
  {
    name: "Asya Files", repo: "asya-files", was: "my-fm", kind: "File manager", stack: "Rust and Qt Quick", text: "A file manager with two folders side by side.",
    status: "Planning. There is no program to run yet.",
    plan: ["Do everything from the keyboard", "Lose no file when a copy is interrupted", "Open servers and archives like folders", "Run on Linux, Windows and macOS"],
  },
  {
    name: "Asya Drive", repo: "asya-drive", was: "my-drive", kind: "Cloud drive client", stack: "Rust and Qt Quick", text: "A cloud drive client for Linux. OneDrive first.",
    status: "Early development. Nothing syncs yet.",
    plan: ["Sync OneDrive, then Google Drive", "Let you choose the folders that come down", "Keep both copies when two changes conflict", "Run on every Linux desktop"],
  },
  {
    name: "Asya Terminal", repo: "asya-terminal", was: "my-term", kind: "Terminal emulator", stack: "Rust and Qt Quick", text: "A terminal emulator that keeps your shells alive.",
    status: "Planning. There is no program to run yet.",
    plan: ["Keep shells running when the window closes or crashes", "Know where each command starts and ends, and how it finished", "Treat everything a program prints as untrusted", "Run on Linux, Windows and macOS"],
  },
];

export const RELEASED = PROJECTS.filter((p) => p.release);
export const COMING = PROJECTS.filter((p) => !p.release);
export const pageOf = (p: Project) => `/projects/${p.repo}`;
export const repoUrl = (p: Project) => `https://github.com/dogusp/${p.repo}`;

/** "2026-12-23" → "23 Dec 2026" */
export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
