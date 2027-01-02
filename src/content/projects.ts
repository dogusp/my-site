/** The projects (Build, D54). Versions are those known when this was written; the Worker keeps them fresh (D59). */
import type { File } from "./downloads.ts";

export interface Project {
  name: string;
  /** Its repository on GitHub, and its page's address here. */
  repo: string;
  /** The name it had until December 2026 (D66); a newer project had none. */
  was?: string;
  text: string;
  kind: string;
  /** Made for the Linux desktop itself, not an app: it stands in a bar of its own on Build (D82). */
  linux?: boolean;
  stack: string;
  release?: Release;
  /** Where it says how to install the release's files. */
  guide?: string;
  /** The files carry no signature that Windows and macOS know, so these warn before the first start. */
  unsigned?: boolean;
  /** The system of an .rpm whose name doesn't tell. */
  rpm?: string;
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
  /** What GitHub lists under it; a release may have none. */
  files?: File[];
}

/** In the order the owner chose (D82); the first one is open on Build. */
export const PROJECTS: Project[] = [
  {
    name: "Asya Mail",
    repo: "asya-mail",
    was: "my-mail",
    kind: "Mail and calendar",
    stack: "Rust and Qt Quick",
    text: "Mail, calendar and contacts, on your own computer.",
    release: {
      version: "v1.3.0",
      date: "2026-12-31",
      news: ["Wide pictures in a signature are no longer cut while you write"],
      files: [
        { name: "asya-mail-1.3.0-x86_64-setup.exe", size: "119 MB" },
        { name: "asya-mail-1.3.0-universal.dmg", size: "332 MB" },
        { name: "asya-mail_1.3.0-1_amd64.deb", size: "118 MB" },
        { name: "asya-mail-1.3.0-1.fc45.x86_64.rpm", size: "31 MB" },
        { name: "asya-mail-1.3.0-x86_64.flatpak", size: "28.5 MB" },
        { name: "asya-mail-1.3.0-x86_64.AppImage", size: "141 MB" },
      ],
    },
    guide: "https://github.com/dogusp/asya-mail/blob/main/docs/GUIDE.md#installing",
    unsigned: true,
  },
  {
    name: "Asya Drive",
    repo: "asya-drive",
    was: "my-drive",
    kind: "Cloud drive client",
    stack: "Rust and Qt Quick",
    text: "Your cloud drives, as folders on your own computer.",
    release: {
      version: "v1.1.1",
      date: "2027-01-01",
      news: ["A SharePoint library goes on uploading after you lose access to the first file you put into it"],
      files: [
        { name: "asya-drive-1.1.1-x86_64-setup.exe", size: "27.4 MB" },
        { name: "asya-drive-1.1.1-universal.dmg", size: "86.7 MB" },
        { name: "asya-drive-cli_1.1.1-1.debian13_amd64.deb", size: "2.11 MB" },
        { name: "asya-drive-daemon_1.1.1-1.debian13_amd64.deb", size: "9.55 MB" },
        { name: "asya-drive-dolphin_1.1.1-1.debian13_amd64.deb", size: "57.8 KB" },
        { name: "asya-drive-nautilus_1.1.1-1.debian13_amd64.deb", size: "19.4 KB" },
        { name: "asya-drive_1.1.1-1.debian13_amd64.deb", size: "3.81 MB" },
        { name: "asya-drive-cli_1.1.1-1.ubuntu26.04_amd64.deb", size: "2.32 MB" },
        { name: "asya-drive-daemon_1.1.1-1.ubuntu26.04_amd64.deb", size: "10.5 MB" },
        { name: "asya-drive-dolphin_1.1.1-1.ubuntu26.04_amd64.deb", size: "61.6 KB" },
        { name: "asya-drive-nautilus_1.1.1-1.ubuntu26.04_amd64.deb", size: "16.6 KB" },
        { name: "asya-drive_1.1.1-1.ubuntu26.04_amd64.deb", size: "4.29 MB" },
        { name: "asya-drive-1.1.1-1.fc45.x86_64.rpm", size: "4.67 MB" },
        { name: "asya-drive-cli-1.1.1-1.fc45.x86_64.rpm", size: "2.41 MB" },
        { name: "asya-drive-daemon-1.1.1-1.fc45.x86_64.rpm", size: "10.6 MB" },
        { name: "asya-drive-dolphin-1.1.1-1.fc45.x86_64.rpm", size: "92.1 KB" },
        { name: "asya-drive-nautilus-1.1.1-1.fc45.x86_64.rpm", size: "38 KB" },
        { name: "asya-drive-1.1.1-1.x86_64.rpm", size: "4.4 MB" },
        { name: "asya-drive-cli-1.1.1-1.x86_64.rpm", size: "2.28 MB" },
        { name: "asya-drive-daemon-1.1.1-1.x86_64.rpm", size: "9.95 MB" },
        { name: "asya-drive-dolphin-1.1.1-1.x86_64.rpm", size: "82.7 KB" },
        { name: "asya-drive-nautilus-1.1.1-1.x86_64.rpm", size: "35.4 KB" },
        { name: "io.github.dogusp.AsyaDrive-1.1.1-x86_64.flatpak", size: "13.4 MB" },
        { name: "Asya-Drive-1.1.1-x86_64.AppImage", size: "50.8 MB" },
      ],
    },
    guide: "https://github.com/dogusp/asya-drive/blob/main/docs/GUIDE.md#installing",
    unsigned: true,
    rpm: "openSUSE",
  },
  {
    name: "Asya for Git",
    repo: "asya-git",
    kind: "Git client",
    stack: "Rust and Qt Quick",
    text: "A desktop client for Git repositories, at GitHub and everywhere else.",
    release: {
      version: "v1.0.1",
      date: "2027-01-02",
      news: ["Cloning and publishing say when an organization at GitHub hasn’t allowed the app yet"],
      files: [
        { name: "asya-for-git-1.0.1-x86_64-setup.exe", size: "59 MB" },
        { name: "asya-for-git-1.0.1-universal.dmg", size: "110 MB" },
        { name: "asya-for-git_1.0.1-1_amd64.deb", size: "30.6 MB" },
        { name: "asya-for-git-1.0.1-1.x86_64.rpm", size: "33.7 MB" },
        { name: "asya-for-git-1.0.1-x86_64.flatpak", size: "8.63 MB" },
        { name: "asya-for-git-1.0.1-x86_64.AppImage", size: "41.8 MB" },
      ],
    },
    guide: "https://github.com/dogusp/asya-git/blob/main/docs/GUIDE.md#install",
    unsigned: true,
    rpm: "Fedora, openSUSE",
  },
  {
    name: "Asya Connect", repo: "asya-connect", was: "my-cm", kind: "Connection manager", stack: "Rust", text: "A connection manager for SSH, RDP and VNC.",
    status: "Early development. The pictures show its design.",
  },
  {
    name: "Asya Files", repo: "asya-files", was: "my-fm", kind: "File manager", stack: "Rust and Qt Quick", text: "A file manager with two folders side by side.",
    status: "Not released yet.",
    plan: ["Do everything from the keyboard", "Lose no file when a copy is interrupted", "Open servers and archives like folders", "Run on Linux, Windows and macOS"],
  },
  {
    name: "Asya Terminal", repo: "asya-terminal", was: "my-term", kind: "Terminal emulator", stack: "Rust and Qt Quick", text: "A terminal emulator that shows how each command ended.",
    status: "Not released yet. The first version is being written.",
    plan: ["Show for each command how it ended and how long it took", "Open again with the same tabs, splits and folders", "Treat everything a program prints as untrusted", "Run on Linux, Windows and macOS"],
  },
  {
    name: "Asya KDE",
    repo: "asya-kde",
    was: "my-kde",
    kind: "Desktop theme",
    linux: true,
    stack: "Python",
    text: "A KDE Plasma 6 theme for long days at the screen.",
    release: {
      version: "v3.0.1",
      date: "2026-12-31",
      news: ["The clock keeps its font when another program’s copy of Ubuntu Sans is updated or removed"],
    },
  },
];

/** The bars of Build. */
export const BARS = [
  { name: "Apps", projects: PROJECTS.filter((p) => !p.linux) },
  { name: "Linux", projects: PROJECTS.filter((p) => p.linux) },
];

export const RELEASED = PROJECTS.filter((p) => p.release);
export const COMING = PROJECTS.filter((p) => !p.release);
export const pageOf = (p: Project) => `/projects/${p.repo}`;
/** Build with this project on the stage. */
export const choiceOf = (p: Project) => `/projects#${p.repo}`;
export const repoUrl = (p: Project) => `https://github.com/dogusp/${p.repo}`;

/** "2026-12-23" → "23 Dec 2026" */
export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
