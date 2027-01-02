/**
 * The texts a project's page is made of (D67): its README, its changelog or its roadmap, as they stand in its
 * repository. `scripts/github.ts` keeps a copy in src/content/github for the build; the Worker reads them again
 * for the page, so a change on GitHub shows without a release of this site.
 */
import type { Project } from "../content/projects.ts";

export interface Source {
  readme?: string;
  changelog?: string;
  roadmap?: string;
}
export const FILES = { readme: "README.md", changelog: "CHANGELOG.md", roadmap: "docs/ROADMAP.md" } as const;

/** A released project tells what is new; one without a release, what comes when. */
export const filesOf = (p: Project): (keyof Source)[] => (p.release ? ["readme", "changelog"] : ["readme", "roadmap"]);

const MAX = 200_000;
/** The newest may hold nothing but a change of name; the one before it is then the news. */
const VERSIONS = 2;

/** The newest released versions of a changelog in the Keep a Changelog form; what is unreleased stays out. */
export const recent = (changelog: string, n = VERSIONS) =>
  changelog
    .split(/^(?=## )/m)
    .filter((s) => /^## \[?v?\d/.test(s))
    .slice(0, n)
    .join("");

/**
 * A changelog names a version while its release is still being made. What can be downloaded is the released one, so the
 * page tells that one's news; a version the changelog doesn't name leaves it as it is.
 */
export function upTo(s: Source, version?: string): Source {
  const all = s.changelog?.split(/^(?=## )/m) ?? [];
  const at = version ? all.findIndex((x) => /^## \[?v?(\d[\w.+-]*)/.exec(x)?.[1] === version.replace(/^v/, "")) : -1;
  return at > 0 ? { ...s, changelog: all.slice(at).join("") } : s;
}

/** The lines of a roadmap that name its milestones and their state; the notes between them stay on GitHub. */
export const outline = (roadmap: string) =>
  roadmap
    .split("\n")
    .filter((l, i, all) => {
      if (/^\|\s*[MRDP]\d+\s*\||^## [MRDP]\d+:|^- \[[ x]\] [MRDP]\d+\b|^- \*\*[MRDP]\d+ |^\*\*[MRDP]\d+, .*?\*\*/.test(l)) return true;
      // an item goes on over the indented lines under it
      let head = i;
      while (head > 0 && /^\s{2,}\S/.test(all[head])) head--;
      return head < i && /^- \*\*[MRDP]\d+ /.test(all[head]);
    })
    // of a note, only the words that say how far it is: "**M1, in progress; waiting for live tests.**"
    .map((l) => (l.startsWith("**") ? /^\*\*.*?\*\*/.exec(l)![0] : l))
    .join("\n");

/** A file that is not there is left out; any other failure throws, so that a half answer never passes for a whole one. */
export async function read(p: Project, get: typeof fetch): Promise<Source> {
  const found = await Promise.all(
    filesOf(p).map(async (key) => {
      const r = await get(`https://raw.githubusercontent.com/dogusp/${p.repo}/HEAD/${FILES[key]}`, { headers: { "user-agent": "my-site" }, signal: AbortSignal.timeout(5000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`${p.repo}/${FILES[key]}: ${r.status}`);
      const text = (await r.text()).replaceAll("\r\n", "\n");
      return [key, (key === "changelog" ? recent(text) : key === "roadmap" ? outline(text) : text).slice(0, MAX)] as const;
    }),
  );
  return Object.fromEntries(found.filter((f) => f !== null));
}

/** Tells a changed source from the one the page was built with. */
export function mark(s: Source): string {
  let h = 5381;
  for (const c of [s.readme, s.changelog, s.roadmap].map((x) => x ?? "").join("\0")) h = ((h * 33) ^ c.codePointAt(0)!) >>> 0;
  return h.toString(36);
}
