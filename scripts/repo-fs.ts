/**
 * The file system Konsole, Dolphin and Kate show (B5): /home/dogus/my-kde is the my-kde repository at
 * the pinned release, file for file, with each entry's size, permissions and the time of the last
 * commit that changed it, as git records it. Nothing in it is made up.
 *
 *   public/fs/tree.json    every entry, the git log, and where each text file's content is
 *   public/fs/f/<n>.txt    the text files (binary files and files over 512 KiB are listed, not served)
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { prune } from "./prune.ts";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(root, "vendor", "my-kde");
const out = join(root, "public", "fs");
const MAX = 512 * 1024;

const git = (...args: string[]) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", maxBuffer: 64 << 20 });

export interface Entry {
  /** Path inside the repository; "" is the repository itself. */
  p: string;
  /** d: folder, f: file. */
  t: "d" | "f";
  /** Bytes (files). */
  s?: number;
  /** Last change: the committer's time, as git records it, with its offset. */
  m: string;
  /** Executable. */
  x?: true;
  /** The content's number under /fs/f/, for text files. */
  c?: number;
}

// the last commit that touched each path: one pass over the history, newest first
const last = new Map<string, string>();
let when = "";
for (const line of git("log", "--format=@%cI", "--name-only").split("\n")) {
  if (line.startsWith("@")) when = line.slice(1);
  else if (line && !last.has(line)) last.set(line, when);
}

const modes = new Map<string, string>();
for (const line of git("ls-files", "-s").trim().split("\n")) {
  const [meta, path] = line.split("\t");
  modes.set(path, meta.split(" ")[0]);
}

const started = Date.now() - 1;
mkdirSync(join(out, "f"), { recursive: true });

const entries = new Map<string, Entry>();
let n = 0;
const later = (a: string, b: string) => (Date.parse(a) >= Date.parse(b) ? a : b);

for (const [path, mode] of [...modes].sort(([a], [b]) => a.localeCompare(b))) {
  const m = last.get(path);
  if (!m) throw new Error("no commit for " + path);
  const size = statSync(join(repo, path)).size;
  const e: Entry = { p: path, t: "f", s: size, m };
  if (mode === "100755") e.x = true;
  if (size <= MAX) {
    const bytes = readFileSync(join(repo, path));
    if (!bytes.includes(0)) {
      e.c = n;
      writeFileSync(join(out, "f", `${n++}.txt`), bytes);
    }
  }
  entries.set(path, e);
  // every folder above it, dated by its latest change
  for (let d = dirname(path); ; d = dirname(d)) {
    const key = d === "." ? "" : d;
    const dir = entries.get(key);
    entries.set(key, { p: key, t: "d", m: dir ? later(dir.m, m) : m });
    if (key === "") break;
  }
}

const log = git("log", "--format=%h%x09%cI%x09%an%x09%s")
  .trim()
  .split("\n")
  .map((l) => {
    const [hash, date, author, subject] = l.split("\t");
    return { hash, date, author, subject };
  });

const tag = git("describe", "--tags", "--exact-match").trim();
writeFileSync(
  join(out, "tree.json"),
  JSON.stringify({ tag, entries: [...entries.values()].sort((a, b) => a.p.localeCompare(b.p)), log }),
);
prune(out, started);
console.log("repo-fs: %s, %d entries, %d text files, %d commits", tag, entries.size, n, log.length);
