/**
 * The file system the apps share (B5): /home/dogus/my-kde is the my-kde repository at the pinned
 * release (public/fs/tree.json, made by scripts/repo-fs.ts); above it, the folders a Fedora home has.
 */

export const USER = "dogus";
export const HOST = "fedora";
export const HOME = `/home/${USER}`;
export const REPO = `${HOME}/my-kde`;
export const CV_FILE = `${HOME}/Documents/Dogus-Peynirci-CV.pdf`;

export interface Node {
  path: string;
  name: string;
  type: "dir" | "file";
  size?: number;
  /** The last change, as git records it (ISO with offset). */
  mtime: string;
  exec?: boolean;
  /** The content's number under /fs/f/, for text files. */
  content?: number;
}

export interface Commit {
  hash: string;
  date: string;
  author: string;
  subject: string;
}

interface Tree {
  tag: string;
  entries: { p: string; t: "d" | "f"; s?: number; m: string; x?: true; c?: number }[];
  log: Commit[];
}

export interface Fs {
  tag: string;
  log: Commit[];
  nodes: Map<string, Node>;
  children: Map<string, Node[]>;
}

/** GNU ls in an English UTF-8 locale: case and leading dots do not count. */
export const collator = new Intl.Collator("en", { sensitivity: "base", ignorePunctuation: true, numeric: false });

export function build(tree: Tree): Fs {
  const nodes = new Map<string, Node>();
  const release = tree.entries.find((e) => e.p === "")!.m;
  // the folders above the repository take the release's date: the clone was made then
  for (const p of ["/", "/home", HOME, `${HOME}/Documents`, `${HOME}/Downloads`])
    nodes.set(p, { path: p, name: p === "/" ? "/" : p.slice(p.lastIndexOf("/") + 1), type: "dir", mtime: release });
  // the CV, which Okular opens (D41)
  nodes.set(CV_FILE, { path: CV_FILE, name: CV_FILE.slice(CV_FILE.lastIndexOf("/") + 1), type: "file", mtime: release });
  for (const e of tree.entries) {
    const path = e.p ? `${REPO}/${e.p}` : REPO;
    nodes.set(path, {
      path,
      name: path.slice(path.lastIndexOf("/") + 1),
      type: e.t === "d" ? "dir" : "file",
      size: e.s,
      mtime: e.m,
      exec: e.x,
      content: e.c,
    });
  }
  const children = new Map<string, Node[]>();
  for (const n of nodes.values()) {
    if (n.path === "/") continue;
    const parent = n.path.slice(0, n.path.lastIndexOf("/")) || "/";
    const list = children.get(parent) ?? [];
    list.push(n);
    children.set(parent, list);
  }
  for (const list of children.values()) list.sort((a, b) => collator.compare(a.name, b.name));
  return { tag: tree.tag, log: tree.log, nodes, children };
}

let loading: Promise<Fs> | null = null;

/** The file system, fetched once. */
export function load(): Promise<Fs> {
  loading ??= fetch("/fs/tree.json")
    .then((r) => {
      if (!r.ok) throw new Error(`tree.json: ${r.status}`);
      return r.json() as Promise<Tree>;
    })
    .then(build)
    .catch((e: unknown) => {
      // a failed fetch is tried again next time, not remembered
      loading = null;
      throw e;
    });
  return loading;
}

const texts = new Map<number, Promise<string>>();

/** A text file's content. */
export function read(node: Node): Promise<string> {
  if (node.content === undefined) return Promise.reject(new Error("binary"));
  const n = node.content;
  if (!texts.has(n)) texts.set(n, fetch(`/fs/f/${n}.txt`).then((r) => r.text()));
  return texts.get(n)!;
}

/** A path made absolute and plain: ~ is home, . and .. are walked. */
export function resolve(cwd: string, path: string): string {
  if (path === "~" || path.startsWith("~/")) path = HOME + path.slice(1);
  const parts = (path.startsWith("/") ? path : `${cwd}/${path}`).split("/");
  const out: string[] = [];
  for (const p of parts) {
    if (!p || p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return "/" + out.join("/");
}

/** A path as the prompt and the title show it: home as ~. */
export function tilde(path: string): string {
  return path === HOME ? "~" : path.startsWith(HOME + "/") ? "~" + path.slice(HOME.length) : path;
}

/** Bytes as Dolphin writes them. */
export function humanSize(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KiB`;
  return `${(b / 1024 / 1024).toFixed(1)} MiB`;
}

/** The wall-clock time a git date records: "2026-12-17T12:04:45+03:00" keeps 12:04. */
export function clock(iso: string): { y: number; mo: number; d: number; h: number; mi: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso)!;
  return { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] };
}

/** Dolphin's date: "17/12/2026 at 12:04". */
export function dolphinDate(iso: string): string {
  const c = clock(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(c.d)}/${p(c.mo)}/${c.y} at ${p(c.h)}:${p(c.mi)}`;
}

/** The permissions ls -l and Dolphin show. */
export function permissions(n: Node): string {
  return n.type === "dir" ? "drwxr-xr-x" : n.exec ? "-rwxr-xr-x" : "-rw-r--r--";
}

/** File icons by extension, as KDE's MIME types name them (shared-mime-info); every one is in Ion. */
export const MIME_ICONS: Record<string, string> = {
  md: "text-markdown",
  py: "text-x-python",
  json: "application-json",
  sh: "application-x-shellscript",
  qml: "text-x-qml",
  png: "image-png",
  jpg: "image-jpeg",
  svg: "image-svg+xml",
  ttf: "font-ttf",
  js: "application-javascript",
  css: "text-css",
  xml: "application-xml",
  yml: "application-x-yaml",
  deb: "application-vnd.debian.binary-package",
  txt: "text-plain",
  pdf: "application-pdf",
};

/** The home's own folders, with the icons Dolphin gives them. */
const PLACE_ICONS: Record<string, string> = {
  [`${HOME}/Documents`]: "folder-documents",
  [`${HOME}/Downloads`]: "folder-download",
};

/** The Ion icon of a file, by its name, as KDE's MIME types pick it. */
export function fileIcon(n: Node): string {
  if (n.type === "dir") return PLACE_ICONS[n.path] ?? "folder";
  if (n.name === "LICENSE") return "text-x-copying";
  const dot = n.name.lastIndexOf(".");
  return (dot > 0 && MIME_ICONS[n.name.slice(dot + 1).toLowerCase()]) || "text-plain";
}
