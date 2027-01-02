/**
 * Reads a project's texts into what its page shows. The result is plain data that React draws, so nothing in a
 * README can bring its own markup: HTML is dropped, a link leads to https or stays text, a picture is left out
 * (the page has the project's pictures already).
 */
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmTableFromMarkdown } from "mdast-util-gfm-table";
import { gfmTable } from "micromark-extension-gfm-table";
import type { PhrasingContent, RootContent } from "mdast";
import { PROJECTS } from "../content/projects.ts";
import { mark, type Source } from "./source.ts";

export type Inline = string | { t: "b"; c: Inline[] } | { t: "i"; c: Inline[] } | { t: "code"; v: string } | { t: "a"; to: string; c: Inline[] };
export type Block =
  | { t: "p"; c: Inline[] }
  | { t: "h"; l: 3 | 4; c: Inline[] }
  | { t: "ul"; i: Block[][] }
  | { t: "ol"; i: Block[][] }
  | { t: "code"; v: string }
  | { t: "quote"; c: Block[] }
  | { t: "table"; h: Inline[][]; r: Inline[][][] };
export interface Section {
  id: string;
  title: string;
  blocks: Block[];
}
export interface Milestone {
  id: string;
  title: string;
  text: string;
  /** Left out where the roadmap doesn't say how far any of them is. */
  state?: "done" | "doing" | "planned";
}
export interface Docs {
  mark: string;
  sections: Section[];
  roadmap: Milestone[];
}

const INSTALL = /^(install|packages$)/i;
/** "What it does", "What it will be". */
const AIM = /^what it\b/i;
/** An introduction shorter than this takes the first section in. */
const SHORT = 700;

export const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");
export const plainText = (c: Inline[]): string => c.map((x) => (typeof x === "string" ? x : x.t === "code" ? x.v : plainText(x.c))).join("");
const words = (b: Block): string =>
  b.t === "code" ? b.v : b.t === "ul" || b.t === "ol" ? b.i.flat().map(words).join(" ") : b.t === "quote" ? b.c.map(words).join(" ") : b.t === "table" ? [...b.h, ...b.r.flat()].map(plainText).join(" ") : plainText(b.c);

/**
 * Leaves out what a text says about the project's change of name (D69): a whole list item, a paragraph that opens
 * with it, or the one sentence in a longer paragraph.
 */
export function withoutRename(md: string, was: string, name: string): string {
  const notice = (s: string) =>
    /\bnew name\b|\baddress is now\b/i.test(s) || new RegExp(`\\bcalled [*\`]*(${name}|${was})\\b|\\b(old|name|place of) .?${was}\\b`).test(s) || (s.includes(was) && /\bstays as it was\b/.test(s));
  let code = false;
  return md
    .split(/(\n\s*\n|\n(?=[-*] ))/)
    .map((block) => {
      const fences = block.match(/^\s*```/gm)?.length ?? 0;
      const inCode = code || fences > 0;
      if (fences % 2) code = !code;
      if (inCode || !notice(block)) return block;
      if (/^\s*[-*] /.test(block)) return "";
      const sentences = block.split(/(?<=[.!?]\**)\s+(?=[A-Z*`])/);
      return notice(sentences[0]) ? "" : sentences.filter((s) => !notice(s)).join(" ");
    })
    .join("");
}

const tree = (md: string) => fromMarkdown(md, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });

function reader(repo: string, all: RootContent[], from = "") {
  /** The addresses kept at the foot of a text: "[1.0.0]: https://…". */
  const kept = new Map(all.flatMap((n) => (n.type === "definition" ? [[n.identifier, n.url] as const] : [])));
  const p = PROJECTS.find((x) => x.repo === repo);
  /** An older text still says the old name. */
  const named = (s: string) => (p?.was ? s.replace(new RegExp(`\\b${p.was}(?![\\w-])`, "g"), p.name) : s);
  /** An address in the repository becomes GitHub's; anything that is not a web page does not become a link. */
  const target = (url: string): string | null => {
    if (url.startsWith("#")) return url;
    try {
      const u = new URL(p?.was ? url.replace(`github.com/dogusp/${p.was}/`, `github.com/dogusp/${repo}/`) : url, `https://github.com/dogusp/${repo}/blob/HEAD/${from}`);
      return u.protocol === "https:" ? u.href : null;
    } catch {
      return null;
    }
  };
  const inline = (nodes: PhrasingContent[]): Inline[] =>
    nodes.flatMap((n): Inline[] => {
      switch (n.type) {
        case "text":
          return [named(n.value.replace(/\s*\n\s*/g, " "))];
        case "inlineCode":
          return [{ t: "code", v: n.value }];
        case "strong":
          return [{ t: "b", c: inline(n.children) }];
        case "emphasis":
          return [{ t: "i", c: inline(n.children) }];
        case "break":
          return [" "];
        case "link":
        case "linkReference": {
          const c = inline(n.children);
          const to = target(n.type === "link" ? n.url : (kept.get(n.identifier) ?? ""));
          return c.length === 0 ? [] : to ? [{ t: "a", to, c }] : c;
        }
        default:
          return []; // pictures, HTML, footnotes
      }
    });
  const blocks = (nodes: RootContent[]): Block[] =>
    nodes.flatMap((n): Block[] => {
      switch (n.type) {
        case "paragraph": {
          const c = inline(n.children);
          // badges, and a row of links with dots between: the page has its own buttons
          return c.some((x) => (typeof x === "string" ? /[\p{L}\p{N}]/u.test(x) : x.t !== "a" && !(x.t === "b" && x.c.every((y) => typeof y !== "string" && y.t === "a")))) ? [{ t: "p", c }] : [];
        }
        case "heading":
          return [{ t: "h", l: n.depth <= 3 ? 3 : 4, c: inline(n.children) }];
        case "list":
          return [{ t: n.ordered ? "ol" : "ul", i: n.children.map((i) => blocks(i.children)) }];
        case "code":
          return [{ t: "code", v: n.value }];
        case "blockquote":
          return [{ t: "quote", c: blocks(n.children) }];
        case "table": {
          const [h, ...r] = n.children.map((row) => row.children.map((cell) => inline(cell.children)));
          const full = r.filter((row) => row.some((c) => plainText(c).trim()));
          return full.length ? [{ t: "table", h: h.some((c) => plainText(c).trim()) ? h : [], r: full }] : [];
        }
        default:
          return [];
      }
    });
  return blocks;
}

function readme(md: string, repo: string): Section[] {
  const all = tree(md).children;
  const read = reader(repo, all);
  const parts: { title: string; nodes: RootContent[] }[] = [{ title: "Overview", nodes: [] }];
  for (const n of all) {
    if (n.type === "heading" && n.depth === 1) continue;
    if (n.type === "heading" && n.depth === 2) parts.push({ title: plainText(read([n]).flatMap((b) => (b.t === "h" ? b.c : []))), nodes: [] });
    else parts.at(-1)!.nodes.push(n);
  }
  const sections = parts.map((p) => ({ id: slug(p.title), title: p.title, blocks: read(p.nodes) })).filter((s, i) => i === 0 || s.blocks.length > 0);
  const [intro, first] = sections;
  if (first && !AIM.test(first.title) && !INSTALL.test(first.title) && intro.blocks.map(words).join(" ").length < SHORT) {
    intro.blocks.push({ t: "h", l: 3, c: [first.title] }, ...first.blocks);
    sections.splice(1, 1);
  }
  return intro.blocks.length ? sections : sections.slice(1);
}

function news(md: string, repo: string): Section | null {
  const all = tree(md).children;
  const read = reader(repo, all);
  const blocks = read(all.map((n): RootContent => (n.type === "heading" && n.depth > 2 ? { ...n, depth: 4 } : n)));
  // "[2.9.0] - 2026-12-23"
  for (const b of blocks) {
    const v = b.t === "h" && b.l === 3 && /^\[?v?([\d.]+[\w.+-]*)\]?\s*[-–]\s*(\d{4}-\d{2}-\d{2})/.exec(plainText(b.c));
    if (v) (b as { c: Inline[] }).c = [`${v[1]}, ${new Date(v[2]).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`];
  }
  // a heading with nothing left under it
  const full = blocks.filter((b, i) => b.t !== "h" || (blocks[i + 1] && !(blocks[i + 1].t === "h" && (blocks[i + 1] as { l: number }).l <= b.l)));
  return full.length ? { id: "whats-new", title: "What’s new", blocks: full } : null;
}

const bare = (s: string) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "").replace(/\s+/g, " ").trim();
const state = (s: string): NonNullable<Milestone["state"]> => (/\bdone\b/i.test(s) ? "done" : /\b(started|in progress|built)\b/i.test(s) ? "doing" : "planned");
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const first = (s: string) => /^.*?[.;](?=\s|$)/.exec(s)?.[0].replace(/[.;]$/, "") ?? s;

/**
 * The milestones of a roadmap, in any of the three forms the projects write them: a table's row, a heading, or
 * a list's item. The rest of a roadmap is working notes and stays on GitHub.
 */
export function milestones(md: string): Milestone[] {
  const now = new Map([...md.matchAll(/^- \[([ x])\] ([MRDP]\d+)\b(.*)$/gm)].map(([, done, id, rest]) => [id, done === "x" ? "done" : state(rest)] as const));
  const notes = new Map([...md.matchAll(/^\*\*([MRDP]\d+), (.*?)\*\*/gm)].map(([, id, text]) => [id, state(text)] as const));
  const out: Milestone[] = [];
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const row = /^\|\s*([MRDP]\d+)\s*\|\s*(.+?)\s*\|(?:\s*(.*?)\s*\|)?\s*$/.exec(lines[i]);
    const head = /^## ([MRDP]\d+): (.+?)(?:\s\((.+)\))?\s*$/.exec(lines[i]);
    const item = /^- \*\*([MRDP]\d+) (.+?)\.?\*\*\s*(.*)$/.exec(lines[i]);
    if (row) {
      const title = /^\*\*(.+?)\*\*(.*)$/.exec(row[2]);
      out.push({ id: row[1], title: bare(title?.[1] ?? row[2].split(/[:;,(]/)[0]).replace(/\.$/, ""), text: first(bare(row[3] ?? "")), state: title?.[2].trim() ? state(title[2]) : (notes.get(row[1]) ?? "planned") });
    } else if (head) out.push({ id: head[1], title: bare(head[2]), text: "", state: state(head[3] ?? "") });
    else if (item) {
      let text = item[3];
      while (/^\s{2,}\S/.test(lines[i + 1] ?? "")) text += " " + lines[++i].trim();
      out.push({ id: item[1], title: bare(item[2]), text: first(bare(text)), state: now.get(item[1]) ?? "planned" });
    }
  }
  // a later table may name a milestone again, for what it waits on, and two parts may share a name
  const told = out.some((m) => m.state !== "planned");
  return out.filter((m, i) => out.findIndex((x) => x.id === m.id || x.title === m.title) === i).map(({ state, ...m }) => ({ ...m, title: upper(m.title), text: upper(m.text), ...(told && { state }) }));
}

/** A text's first sentence and what follows it, or null when it is one sentence. */
export function sentence(c: Inline[]): [Inline[], Inline[]] | null {
  for (const [i, x] of c.entries()) {
    const end = typeof x === "string" ? /[.!?]\s+(?=\p{Lu})/u.exec(x) : null;
    if (end) return [[...c.slice(0, i), (x as string).slice(0, end.index + 1)], [(x as string).slice(end.index + end[0].length), ...c.slice(i + 1)]];
  }
  return null;
}
/** A paragraph longer than this is told by its first sentence. */
const LONG = 300;
const brief = (b: Block): Block => (b.t === "p" && plainText(b.c).length > LONG ? { t: "p", c: sentence(b.c)?.[0] ?? b.c } : b);

/**
 * The page tells a project once, from top to bottom: what it is, what it does when the start does not list it, the
 * commands or packages to install it, and the newest version. The rest of a README stays on GitHub.
 */
const toReleases = (x: Inline): boolean => typeof x !== "string" && (x.t === "a" ? /\/releases(\/latest)?$/.test(x.to) && /^download/i.test(plainText(x.c)) : x.t === "b" && toReleases(x.c[0]));
function story(all: Section[], latest: Section | null): Section[] {
  const [intro] = all;
  const out: Section[] = [];
  if (intro) {
    // the first paragraph gives the large sentence and one paragraph after it
    // (one that only leads to the releases says what the page's own button does)
    const [start, ...rest] = intro.blocks.filter((b, i) => !i || !(b.t === "p" && toReleases(b.c[0])));
    const cut = start.t === "p" && sentence(start.c);
    out.push({ ...intro, blocks: [...(cut ? [{ t: "p" as const, c: cut[0] }, brief({ t: "p", c: cut[1] })] : [start]), ...rest.map(brief)] });
  }
  const aim = all.find((x) => x !== intro && AIM.test(x.title));
  if (aim && !intro.blocks.some((b) => b.t === "ul")) out.push(aim);
  const install = all.find((x) => x !== intro && INSTALL.test(x.title));
  // without either, the paragraph that says which packages there are
  const how = install?.blocks.find((b) => b.t === "code" || b.t === "table") ?? install?.blocks.find((b) => b.t === "p");
  if (install && how) out.push({ ...install, blocks: [how] });
  if (latest) {
    const [head, ...blocks] = latest.blocks;
    const end = blocks.findIndex((b) => b.t === "h" && b.l === 3);
    const version = head.t === "h" ? plainText(head.c).split(",")[0] : "";
    out.push({ id: latest.id, title: `New in ${version}`, blocks: end < 0 ? blocks : blocks.slice(0, end) });
  }
  return out;
}

export function parse(s: Source, repo: string): Docs {
  const p = PROJECTS.find((x) => x.repo === repo);
  const clean = (md: string) => (p?.was ? withoutRename(md, p.was, p.name) : md);
  const latest = s.changelog ? news(clean(s.changelog), repo) : null;
  return { mark: mark(s), sections: story(s.readme ? readme(clean(s.readme), repo) : [], latest), roadmap: s.roadmap ? milestones(s.roadmap) : [] };
}
