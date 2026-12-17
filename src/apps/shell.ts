/**
 * Konsole's bash, over the shared file system (B5). Each command prints what bash, coreutils and git
 * print for the my-kde repository; a command it does not have gets bash's own "command not found".
 *
 * Colours are ANSI indices as Konsole draws them with my-kde's scheme: bold text takes the intense
 * colour (8 to 15), as Konsole does by default.
 */
import { collator, HOME, HOST, permissions, read, resolve, tilde, USER, type Fs, type Node } from "../fs/fs";
import type { AppId } from "../desktop/apps";

/** A run of text: its ANSI colour (0 to 15) and whether it is bold. */
export interface Seg {
  t: string;
  fg?: number;
  b?: boolean;
}
export type Line = Seg[];

export interface Session {
  cwd: string;
  history: string[];
}

export interface Effects {
  open(app: AppId, path?: string): void;
  clear(): void;
  exit(): void;
}

const seg = (t: string, fg?: number, b?: boolean): Seg => ({ t, fg, b });
const plain = (t: string): Line => [seg(t)];

/** bash's prompt as the owner's session shows it: user@host in green, the folder in blue. */
export function prompt(cwd: string): Line {
  return [seg(`${USER}@${HOST}`, 10, true), seg(":"), seg(tilde(cwd), 12, true), seg("$ ")];
}

/** The title Konsole gives the tab: the folder's name, then the program. */
export function title(cwd: string): string {
  const name = cwd === HOME ? "~" : cwd.slice(cwd.lastIndexOf("/") + 1) || "/";
  return `${name} : bash — Konsole`;
}

/** Words as bash splits them, with quotes. */
export function words(input: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quote: string | null = null;
  let any = false;
  for (const ch of input) {
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
      any = true;
    } else if (/\s/.test(ch)) {
      if (cur || any) out.push(cur);
      cur = "";
      any = false;
    } else cur += ch;
  }
  if (cur || any) out.push(cur);
  return out;
}

function lsName(n: Node): Seg {
  if (n.type === "dir") return seg(n.name, 12, true);
  if (n.exec) return seg(n.name, 10, true);
  return seg(n.name);
}

/** GNU ls's columns (-C): as many as fit the width, filled down first, two spaces apart. */
export function columns(names: Seg[], width: number): Line[] {
  if (names.length === 0) return [];
  for (let cols = names.length; cols >= 1; cols--) {
    const rows = Math.ceil(names.length / cols);
    const widths: number[] = [];
    for (let c = 0; c < cols; c++) {
      const col = names.slice(c * rows, c * rows + rows);
      if (col.length) widths.push(Math.max(...col.map((s) => s.t.length)));
    }
    const total = widths.reduce((a, w) => a + w, 0) + 2 * (widths.length - 1);
    if (total <= width || cols === 1) {
      const lines: Line[] = [];
      for (let r = 0; r < rows; r++) {
        const line: Line = [];
        for (let c = 0; c < widths.length; c++) {
          const s = names[c * rows + r];
          if (!s) continue;
          const last = c === widths.length - 1 || !names[(c + 1) * rows + r];
          line.push(s);
          if (!last) line.push(seg(" ".repeat(widths[c] - s.t.length + 2)));
        }
        lines.push(line);
      }
      return lines;
    }
  }
  return [];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function lsLong(fs: Fs, nodes: Node[]): Line[] {
  const size = (n: Node) => String(n.type === "dir" ? 4096 : (n.size ?? 0));
  const w = Math.max(...nodes.map((n) => size(n).length));
  const links = (n: Node) => (n.type === "dir" ? String(2 + (fs.children.get(n.path) ?? []).filter((c) => c.type === "dir").length) : "1");
  const lw = Math.max(...nodes.map((n) => links(n).length));
  return nodes.map((n) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(n.mtime)!;
    const date = `${MONTHS[+m[2] - 1]} ${String(+m[3]).padStart(2)} ${m[4]}:${m[5]}`;
    return [
      seg(`${permissions(n)}. ${links(n).padStart(lw)} ${USER} ${USER} ${size(n).padStart(w)} ${date} `),
      lsName(n),
    ];
  });
}

/** Paths a word could complete to, for Tab. */
export function complete(fs: Fs, cwd: string, word: string): string[] {
  const slash = word.lastIndexOf("/");
  const dirPart = slash >= 0 ? word.slice(0, slash + 1) : "";
  const base = slash >= 0 ? word.slice(slash + 1) : word;
  const dir = resolve(cwd, dirPart || ".");
  return (fs.children.get(dir) ?? [])
    .filter((n) => n.name.startsWith(base) && (base.startsWith(".") || !n.name.startsWith(".")))
    .map((n) => dirPart + n.name + (n.type === "dir" ? "/" : ""));
}

const COMMANDS = ["cat", "cd", "clear", "date", "dolphin", "echo", "exit", "git", "head", "history", "hostname", "kate", "ls", "pwd", "tail", "whoami"];

/** Runs one line; returns what it prints. */
export async function run(fs: Fs, s: Session, input: string, fx: Effects, width = 80): Promise<Line[]> {
  const argv = words(input);
  if (argv.length === 0) return [];
  const [cmd, ...args] = argv;
  const flags = args.filter((a) => a.startsWith("-") && a !== "-");
  const paths = args.filter((a) => !a.startsWith("-") || a === "-");
  const node = (p: string) => fs.nodes.get(resolve(s.cwd, p));

  switch (cmd) {
    case "pwd":
      return [plain(s.cwd)];
    case "whoami":
      return [plain(USER)];
    case "hostname":
      return [plain(HOST)];
    case "echo":
      return [plain(args.join(" "))];
    case "clear":
      fx.clear();
      return [];
    case "exit":
      fx.exit();
      return [];
    case "date":
      return [
        plain(
          new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
            timeZoneName: "short",
            year: "numeric",
          })
            .format(new Date())
            .replaceAll(",", ""),
        ),
      ];
    case "history":
      return s.history.map((h, i) => plain(`${String(i + 1).padStart(5)}  ${h}`));
    case "cd": {
      const target = resolve(s.cwd, paths[0] ?? HOME);
      const n = fs.nodes.get(target);
      if (!n) return [plain(`bash: cd: ${paths[0]}: No such file or directory`)];
      if (n.type !== "dir") return [plain(`bash: cd: ${paths[0]}: Not a directory`)];
      s.cwd = target;
      return [];
    }
    case "ls": {
      const all = flags.some((f) => f.includes("a"));
      const long = flags.some((f) => f.includes("l"));
      const targets = paths.length ? paths : ["."];
      const out: Line[] = [];
      for (const [i, p] of targets.entries()) {
        const n = node(p);
        if (!n) {
          out.push(plain(`ls: cannot access '${p}': No such file or directory`));
          continue;
        }
        let list = n.type === "dir" ? (fs.children.get(n.path) ?? []) : [n];
        if (!all) list = list.filter((c) => !c.name.startsWith("."));
        list = [...list].sort((a, b) => collator.compare(a.name, b.name));
        if (targets.length > 1) {
          if (i > 0) out.push([]);
          out.push(plain(`${p}:`));
        }
        if (long) {
          if (n.type === "dir") out.push(plain(`total ${list.length * 4}`));
          if (list.length) out.push(...lsLong(fs, list));
        } else out.push(...columns(list.map(lsName), width));
      }
      return out;
    }
    case "cat":
    case "head":
    case "tail": {
      if (paths.length === 0) return [];
      const nFlag = args.indexOf("-n");
      const count = Number(nFlag >= 0 ? args[nFlag + 1] : (flags.find((f) => /^-\d+$/.test(f))?.slice(1) ?? 10));
      const files = nFlag >= 0 ? paths.filter((p) => p !== args[nFlag + 1]) : paths;
      const out: Line[] = [];
      for (const p of files) {
        const n = node(p);
        if (!n) out.push(plain(`${cmd}: ${p}: No such file or directory`));
        else if (n.type === "dir") out.push(plain(`${cmd}: ${p}: Is a directory`));
        else if (n.content === undefined) out.push(plain(`${cmd}: ${p}: a binary file; open it in Dolphin`));
        else {
          let lines = (await read(n)).split("\n");
          if (lines.at(-1) === "") lines.pop();
          if (cmd === "head") lines = lines.slice(0, count);
          if (cmd === "tail") lines = lines.slice(-count);
          out.push(...lines.map(plain));
        }
      }
      return out;
    }
    case "kate":
    case "dolphin": {
      const p = paths[0];
      if (p && !node(p)) return [plain(`${cmd}: ${p}: No such file or directory`)];
      fx.open(cmd, p ? resolve(s.cwd, p) : s.cwd);
      return [];
    }
    case "git":
      return git(fs, s, args);
    case "./install.sh":
    case "bash":
    case "sh": {
      const script = cmd === "./install.sh" ? "install.sh" : paths[0];
      const n = script ? node(script) : undefined;
      if (!n || n.name !== "install.sh") return [plain(`bash: ${script ?? cmd}: No such file or directory`)];
      // installing needs a real Plasma session; every run prints the script's own usage() instead:
      // sed -n '2,21p' "$0" | sed 's/^# \{0,1\}//'
      return (await read(n))
        .split("\n")
        .slice(1, 21)
        .map((l) => plain(l.replace(/^# ?/, "")));
    }
    default:
      return [plain(`bash: ${cmd}: command not found`)];
  }
}

/** git's default date: "Thu Dec 17 12:04:45 2026 +0300", in the committer's own time. */
export function gitDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2}:\d{2})([+-]\d{2}):(\d{2})$/.exec(iso);
  if (!m) return iso;
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()];
  return `${wd} ${MONTHS[+m[2] - 1]} ${+m[3]} ${m[4]} ${m[1]} ${m[5]}${m[6]}`;
}

function git(fs: Fs, s: Session, args: string[]): Line[] {
  const repo = s.cwd === "/home/dogus/my-kde" || s.cwd.startsWith("/home/dogus/my-kde/");
  if (!repo) return [plain("fatal: not a git repository (or any of the parent directories): .git")];
  const [sub, ...rest] = args;
  if (sub === "status")
    return [
      plain("On branch main"),
      plain("Your branch is up to date with 'origin/main'."),
      [],
      plain("nothing to commit, working tree clean"),
    ];
  if (sub === "log") {
    const oneline = rest.includes("--oneline");
    const nArg = rest.find((a) => /^-\d+$/.test(a));
    const nIdx = rest.indexOf("-n");
    const count = nArg ? Number(nArg.slice(1)) : nIdx >= 0 ? Number(rest[nIdx + 1]) : Infinity;
    const out: Line[] = [];
    fs.log.slice(0, count).forEach((c, i) => {
      const deco: Line = [];
      const tag = /^Release (\d+\.\d+\.\d+)/.exec(c.subject)?.[1];
      // a clone made at the release: HEAD is main, which origin's main and HEAD point at too
      if (i === 0) deco.push(seg("HEAD -> ", 14, true), seg("main", 10, true), seg(", ", 3));
      if (tag) deco.push(seg(`tag: v${tag}`, 11, true));
      if (i === 0) deco.push(seg(", ", 3), seg("origin/main", 9, true), seg(", ", 3), seg("origin/HEAD", 9, true));
      const decorated: Line = deco.length ? [seg(" (", 3), ...deco, seg(")", 3)] : [];
      if (oneline) out.push([seg(c.hash, 3), ...decorated, seg(" " + c.subject)]);
      else {
        if (i > 0) out.push([]);
        out.push([seg(`commit ${c.hash}`, 3), ...decorated]);
        out.push(plain(`Author: ${c.author}`));
        out.push(plain(`Date:   ${gitDate(c.date)}`));
        out.push([], plain("    " + c.subject));
      }
    });
    return out;
  }
  return [plain(`git: '${sub ?? ""}' is not a git command. See 'git --help'.`)];
}

export { COMMANDS };
