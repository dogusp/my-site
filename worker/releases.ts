/** The projects' latest releases from GitHub's public pages (D59): no key, and no share of its API's limit. */
export interface Latest {
  version: string;
  date: string;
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
  const feed = await get(`${base}.atom`, init);
  if (!feed.ok) return null;
  const date = dateIn(await feed.text(), version);
  return date ? { version, date } : null;
}
