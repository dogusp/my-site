/**
 * GitHub in the desktop's Firefox (D44): an address on github.com read as a profile or a repository, its
 * data from GitHub's public API, and a README as GitHub renders it, cleaned before it is shown. Nothing
 * here signs in: without a token the API allows 60 requests an hour per visitor, so every answer is kept
 * for the visit.
 */

const API = "https://api.github.com";

/** What a github.com address shows here: a profile, a repository's front page, or neither. */
export type GitHubRoute =
  | { kind: "profile"; user: string }
  | { kind: "repo"; user: string; repo: string }
  | { kind: "other" };

const NAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO = /^[A-Za-z0-9._-]{1,100}$/;
/** github.com's own pages, which are not user names. */
const RESERVED = new Set(["features", "pricing", "login", "signup", "explore", "topics", "marketplace", "settings", "orgs", "about", "search", "trending", "sponsors", "notifications", "new"]);

export function isGitHub(url: string): boolean {
  try {
    const h = new URL(url).host;
    return h === "github.com" || h === "www.github.com";
  } catch {
    return false;
  }
}

export function githubRoute(url: string): GitHubRoute {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return { kind: "other" };
  }
  const parts = u.pathname.split("/").filter(Boolean);
  if (!isGitHub(url) || !parts.length || !NAME.test(parts[0]) || RESERVED.has(parts[0].toLowerCase())) return { kind: "other" };
  if (parts.length === 1) return { kind: "profile", user: parts[0] };
  const repo = parts[1].replace(/\.git$/, "");
  if (parts.length === 2 && REPO.test(repo)) return { kind: "repo", user: parts[0], repo };
  return { kind: "other" };
}

/** The tab's title for a GitHub page: its path, as the board draws it ("dogusp", "dogusp/my-kde"). */
export function githubTitle(url: string): string {
  const r = githubRoute(url);
  if (r.kind === "profile") return r.user;
  if (r.kind === "repo") return `${r.user}/${r.repo}`;
  return "github.com";
}

export interface User {
  login: string;
  name: string | null;
  public_repos: number;
  created_at: string;
  html_url: string;
}
export interface Repo {
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  license: { spdx_id: string } | null;
  pushed_at: string;
  default_branch: string;
  html_url: string;
  fork: boolean;
}

/** Why a page could not be shown, in the words the page uses. */
export class GitHubError extends Error {
  constructor(readonly kind: "limit" | "missing" | "network") {
    super(kind);
  }
}

const cache = new Map<string, Promise<unknown>>();

async function get<T>(path: string, accept = "application/vnd.github+json"): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API + path, { headers: { Accept: accept } });
  } catch {
    throw new GitHubError("network");
  }
  if (res.status === 404) throw new GitHubError("missing");
  if (res.status === 403 || res.status === 429) throw new GitHubError("limit");
  if (!res.ok) throw new GitHubError("network");
  return (accept.includes("html") ? res.text() : res.json()) as Promise<T>;
}

/** One request per address for the whole visit; a failed one is tried again next time. */
function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  let p = cache.get(key) as Promise<T> | undefined;
  if (!p) {
    p = load();
    cache.set(key, p);
    p.catch(() => cache.delete(key));
  }
  return p;
}

export const loadUser = (user: string) => cached(`u:${user}`, () => get<User>(`/users/${user}`));
export const loadRepos = (user: string) =>
  cached(`r:${user}`, () => get<Repo[]>(`/users/${user}/repos?per_page=100&sort=pushed`));
export const loadRepo = (user: string, repo: string) => cached(`p:${user}/${repo}`, () => get<Repo>(`/repos/${user}/${repo}`));
/** The README as GitHub renders it; null when the repository has none. */
export const loadReadme = (user: string, repo: string) =>
  cached(`m:${user}/${repo}`, () =>
    get<string>(`/repos/${user}/${repo}/readme`, "application/vnd.github.html+json").catch((e: unknown) => {
      if (e instanceof GitHubError && e.kind === "missing") return null;
      throw e;
    }),
  );

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "17 Dec 2026", as the rest of the desktop writes a date. */
export function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`;
}
/** "July 2025". */
export function monthYear(iso: string): string {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** GitHub's colours for the languages it names (github-linguist), for the dot beside a language. */
const LANGUAGE_COLOURS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Rust: "#dea584",
  Shell: "#89e051",
  Go: "#00add8",
  "C#": "#178600",
  "C++": "#f34b7d",
  C: "#555555",
  QML: "#44a51c",
  HTML: "#e34c26",
  CSS: "#663399",
  Astro: "#ff5a03",
};
export const languageColour = (language: string) => LANGUAGE_COLOURS[language] ?? "#9aa3b2";

const TAGS = new Set([
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "a", "img", "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td",
  "pre", "code", "blockquote", "em", "strong", "b", "i", "del", "s", "br", "hr", "div", "span", "details", "summary",
  "kbd", "sup", "sub", "picture",
]);
const ATTRIBUTES = new Set(["href", "src", "alt", "title", "id", "align", "colspan", "rowspan", "width", "height", "open"]);

/**
 * A README as GitHub renders it, made safe and local: only the tags and attributes of Markdown, links and
 * pictures resolved against the repository, badges and GitHub's heading anchors left out. Links that this
 * Firefox shows are marked `data-inside`; the rest open in a new tab (D43).
 */
export function cleanReadme(html: string, repo: Repo, inside: (url: string) => boolean): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const base = `https://github.com/${repo.full_name}/blob/${repo.default_branch}/`;
  const raw = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/`;

  doc.querySelectorAll("a.anchor, svg, script, style, iframe, object, embed, form, input, button, source, video, audio").forEach((n) => n.remove());
  doc.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src") ?? "";
    const canonical = img.getAttribute("data-canonical-src") ?? "";
    if (/\/badge\.svg(\?|$)/.test(src) || /shields\.io|badgen\.net/.test(canonical + src)) {
      const link = img.closest("a");
      (link ?? img).remove();
    }
  });

  const walk = (el: Element) => {
    for (const child of [...el.children]) {
      const tag = child.tagName.toLowerCase();
      if (!TAGS.has(tag)) {
        child.replaceWith(...child.childNodes);
        continue;
      }
      for (const { name } of [...child.attributes]) if (!ATTRIBUTES.has(name)) child.removeAttribute(name);
      walk(child);
    }
  };
  // the walk unwraps a tag by moving its children up: repeat until nothing is left to unwrap
  let before = "";
  while (before !== doc.body.innerHTML) {
    before = doc.body.innerHTML;
    walk(doc.body);
  }

  doc.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src") ?? "";
    let abs: URL;
    try {
      abs = new URL(src, raw);
    } catch {
      img.remove();
      return;
    }
    if (abs.protocol !== "https:") img.remove();
    else {
      img.setAttribute("src", abs.href);
      img.setAttribute("loading", "lazy");
      img.setAttribute("referrerpolicy", "no-referrer");
    }
  });
  doc.querySelectorAll("a").forEach((a) => {
    const href = a.getAttribute("href") ?? "";
    if (href.startsWith("#")) {
      a.setAttribute("href", "#user-content-" + decodeURIComponent(href.slice(1)));
      a.setAttribute("data-anchor", "");
      return;
    }
    let abs: URL;
    try {
      abs = new URL(href, base);
    } catch {
      a.removeAttribute("href");
      return;
    }
    if (abs.protocol !== "https:" && abs.protocol !== "http:" && abs.protocol !== "mailto:") {
      a.removeAttribute("href");
      return;
    }
    a.setAttribute("href", abs.href);
    if (inside(abs.href)) a.setAttribute("data-inside", "");
    else {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    }
  });
  doc.querySelectorAll("[id]").forEach((n) => {
    const id = n.getAttribute("id")!;
    if (!id.startsWith("user-content-")) n.setAttribute("id", "user-content-" + id);
  });
  // a heading's anchor used to sit beside it: GitHub's id is on that anchor, keep it on the heading
  doc.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h) => {
    if (!h.id) h.id = "user-content-" + (h.textContent ?? "").trim().toLowerCase().replace(/[^\w\- ]/g, "").replace(/ /g, "-");
  });
  doc.querySelectorAll("p").forEach((p) => {
    if (!p.textContent?.trim() && !p.querySelector("img")) p.remove();
  });
  return doc.body.innerHTML;
}
