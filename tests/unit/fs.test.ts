import { describe, expect, it } from "vitest";
import { build, dolphinDate, fileIcon, HOME, humanSize, permissions, REPO, resolve, tilde } from "../../src/fs/fs";
import { columns, complete, gitDate, prompt, run, title, words, type Effects, type Line } from "../../src/apps/shell";
import { dolphinOrder, summary } from "../../src/apps/Dolphin";
import { mode } from "../../src/apps/highlight";

const T = "2026-12-17T12:04:45+03:00";
const fs = build({
  tag: "v2.4.5",
  entries: [
    { p: "", t: "d", m: T },
    { p: ".github", t: "d", m: T },
    { p: ".github/ci.yml", t: "f", s: 10, m: T, c: 0 },
    { p: "src", t: "d", m: T },
    { p: "src/a.py", t: "f", s: 2048, m: T, c: 1 },
    { p: "README.md", t: "f", s: 23590, m: T, c: 2 },
    { p: "install.sh", t: "f", s: 89047, m: T, x: true, c: 3 },
    { p: "LICENSE", t: "f", s: 35149, m: T },
  ],
  log: [
    { hash: "936451f", date: T, author: "Dogus Peynirci", subject: "Release 2.4.5: the products' own icons" },
    { hash: "1234567", date: T, author: "Dogus Peynirci", subject: "Fix a thing" },
  ],
});
const text = (lines: Line[]) => lines.map((l) => l.map((s) => s.t).join(""));
const fx = (): Effects & { calls: string[] } => {
  const calls: string[] = [];
  return { calls, open: (a, p) => calls.push(`open ${a} ${p}`), clear: () => calls.push("clear"), exit: () => calls.push("exit") };
};

describe("paths", () => {
  it("resolves ~, . and ..", () => {
    expect(resolve(REPO, "src/../README.md")).toBe(`${REPO}/README.md`);
    expect(resolve("/tmp", "~")).toBe(HOME);
    expect(resolve(REPO, "/")).toBe("/");
    expect(tilde(`${REPO}/src`)).toBe("~/my-kde/src");
  });
  it("writes sizes, dates and permissions as Dolphin does", () => {
    expect(humanSize(94)).toBe("94 B");
    expect(humanSize(89047)).toBe("87.0 KiB");
    expect(dolphinDate(T)).toBe("17/12/2026 at 12:04");
    expect(permissions(fs.nodes.get(`${REPO}/install.sh`)!)).toBe("-rwxr-xr-x");
    expect(permissions(fs.nodes.get(`${REPO}/src`)!)).toBe("drwxr-xr-x");
    expect(fileIcon(fs.nodes.get(`${REPO}/README.md`)!)).toBe("text-markdown");
    expect(fileIcon(fs.nodes.get(`${REPO}/LICENSE`)!)).toBe("text-x-copying");
  });
  it("puts the repository under a Fedora home, with the CV in Documents", () => {
    expect(fs.children.get(`${HOME}/Documents`)!.map((n) => n.name)).toEqual(["Dogus-Peynirci-CV.pdf"]);
    expect(fileIcon(fs.nodes.get(`${HOME}/Documents`)!)).toBe("folder-documents");
    expect(fileIcon(fs.nodes.get(`${HOME}/Documents/Dogus-Peynirci-CV.pdf`)!)).toBe("application-pdf");
    expect(fs.children.get(HOME)!.map((n) => n.name)).toEqual(["Documents", "Downloads", "my-kde"]);
  });
});

describe("Dolphin", () => {
  it("sorts folders first, hidden ones first in each group", () => {
    const names = [...fs.children.get(REPO)!].sort(dolphinOrder).map((n) => n.name);
    expect(names).toEqual([".github", "src", "install.sh", "LICENSE", "README.md"]);
  });
  it("counts the folder as its status bar does", () => {
    expect(summary(fs.children.get(REPO)!)).toBe("2 folders, 3 files (144.3 KiB)");
  });
});

describe("Konsole", () => {
  it("prompts and titles as the owner's bash does", () => {
    expect(text([prompt(REPO)])).toEqual(["dogus@fedora:~/my-kde$ "]);
    expect(title(`${REPO}/src`)).toBe("src : bash — Konsole");
  });
  it("splits words with quotes", () => {
    expect(words(`cat "a b" c`)).toEqual(["cat", "a b", "c"]);
  });
  it("lays ls out in columns, filled down first", () => {
    const segs = ["aa", "b", "cc", "d"].map((t) => ({ t }));
    expect(text(columns(segs, 80))).toEqual(["aa  b  cc  d"]);
    expect(text(columns(segs, 6))).toEqual(["aa  cc", "b   d"]);
  });
  it("runs ls, cd and pwd", async () => {
    const s = { cwd: REPO, history: [] };
    expect(text(await run(fs, s, "ls", fx()))).toEqual(["install.sh  LICENSE  README.md  src"]);
    expect(text(await run(fs, s, "ls -a", fx()))[0]).toContain(".github");
    expect(await run(fs, s, "cd src", fx())).toEqual([]);
    expect(text(await run(fs, s, "pwd", fx()))).toEqual([`${REPO}/src`]);
    expect(text(await run(fs, s, "cd nowhere", fx()))).toEqual(["bash: cd: nowhere: No such file or directory"]);
    expect(text(await run(fs, s, "vim", fx()))).toEqual(["bash: vim: command not found"]);
  });
  it("colours folders and executables as ls does", async () => {
    const [line] = await run(fs, { cwd: REPO, history: [] }, "ls", fx());
    expect(line.find((x) => x.t === "src")).toMatchObject({ fg: 12, b: true });
    expect(line.find((x) => x.t === "install.sh")).toMatchObject({ fg: 10, b: true });
  });
  it("prints git log with the clone's decorations", async () => {
    const out = text(await run(fs, { cwd: REPO, history: [] }, "git log --oneline -2", fx()));
    expect(out).toEqual([
      "936451f (HEAD -> main, tag: v2.4.5, origin/main, origin/HEAD) Release 2.4.5: the products' own icons",
      "1234567 Fix a thing",
    ]);
    expect(gitDate(T)).toBe("Thu Dec 17 12:04:45 2026 +0300");
    expect(text(await run(fs, { cwd: HOME, history: [] }, "git status", fx()))[0]).toMatch(/^fatal: not a git repository/);
  });
  it("opens Kate and Dolphin, clears and exits", async () => {
    const f = fx();
    const s = { cwd: REPO, history: [] };
    await run(fs, s, "kate README.md", f);
    await run(fs, s, "dolphin", f);
    await run(fs, s, "clear", f);
    await run(fs, s, "exit", f);
    expect(f.calls).toEqual([`open kate ${REPO}/README.md`, `open dolphin ${REPO}`, "clear", "exit"]);
  });
  it("completes paths with Tab", () => {
    expect(complete(fs, REPO, "RE")).toEqual(["README.md"]);
    expect(complete(fs, REPO, "s")).toEqual(["src/"]);
    expect(complete(fs, REPO, ".g")).toEqual([".github/"]);
  });
});

describe("Kate", () => {
  it("names the mode as its status bar does", () => {
    expect(mode("build.py")).toEqual({ label: "Python", lang: "python" });
    expect(mode("install.sh").label).toBe("Bash");
    expect(mode("LICENSE")).toEqual({ label: "Normal", lang: null });
  });
});
