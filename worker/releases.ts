import type { File } from "../src/content/downloads.ts";

/** The projects' latest releases from GitHub's public pages (D59): no key, and no share of its API's limit. */
export interface Latest {
  version: string;
  date: string;
  /** Left out when GitHub does not tell: the page then keeps what it knows. */
  files?: File[];
}

/** ".../releases/tag/v2.9.0" → "v2.9.0"; a repository without a release leads to ".../releases". */
export const tagIn = (location: string | null): string | null => {
  const tag = /\/releases\/tag\/([^/?#]+)$/.exec(location ?? "")?.[1];
  return tag ? decodeURIComponent(tag) : null;
};

/** The day of a tag's release in the repository's Atom feed. */
export function dateIn(feed: string, tag: string): string | null {
  for (const [, entry] of feed.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    if (tagIn(/<link[^>]*href="([^"]+)"/.exec(entry)?.[1] ?? null) !== tag) continue;
    return /<updated>(\d{4}-\d{2}-\d{2})T/.exec(entry)?.[1] ?? null;
  }
  return null;
}

/** The files of a release in GitHub's list of them. Every such list ends with the source code; one without it is something else. */
export function filesIn(list: string): File[] | undefined {
  if (!list.includes("/archive/refs/tags/")) return undefined;
  return list.split("<li").flatMap((row) => {
    const name = /href="\/dogusp\/[\w.-]+\/releases\/download\/[^/"]+\/([^/"]+)"/.exec(row)?.[1];
    const size = />\s*(\d[\d.,]* (?:Bytes|KB|MB|GB))\s*</.exec(row)?.[1];
    return name && size ? [{ name: decodeURIComponent(name), size }] : [];
  });
}

const RENAMED = /^https:\/\/github\.com\/dogusp\/[\w.-]+\/releases\/latest$/;

export async function latest(repo: string, get: typeof fetch): Promise<Latest | null> {
  const base = `https://github.com/dogusp/${repo}/releases`;
  const init = { headers: { "user-agent": "my-site" }, signal: AbortSignal.timeout(5000) };
  const head = { ...init, method: "HEAD", redirect: "manual" } as const;
  let to = (await get(`${base}/latest`, head)).headers.get("location");
  // a renamed repository first sends its old name to the new one, and only that one names the release
  if (to && RENAMED.test(to)) to = (await get(to, head)).headers.get("location");
  const version = tagIn(to);
  if (!version) return null;
  const [feed, files] = await Promise.all([
    get(`${base}.atom`, init),
    // the links are an extra: without them the version still stands
    get(`${base}/expanded_assets/${encodeURIComponent(version)}`, init).then(async (r) => (r.ok ? filesIn(await r.text()) : undefined)).catch(() => undefined),
  ]);
  if (!feed.ok) return null;
  const date = dateIn(await feed.text(), version);
  return date ? { version, date, ...(files && { files }) } : null;
}
