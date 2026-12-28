import { useEffect, useState } from "react";
import { PROJECTS, type Release } from "../content/projects";

/** What the Worker says about a project's latest release (D59). */
export type Fresh = Record<string, { version: string; date: string }>;

const known = (): Record<string, Release> => Object.fromEntries(PROJECTS.flatMap((p) => (p.release ? [[p.repo, p.release]] : [])));

/** A version newer than the one written here has no news yet: the page then links to its notes. */
export function merge(base: Record<string, Release>, fresh: Fresh): Record<string, Release> {
  const out = { ...base };
  for (const [repo, r] of Object.entries(fresh)) {
    if (!PROJECTS.some((p) => p.repo === repo) || !/^v?\d[\w.+-]{0,30}$/.test(r?.version) || Number.isNaN(Date.parse(r.date))) continue;
    if (out[repo]?.version !== r.version) out[repo] = { version: r.version, date: r.date, news: [] };
  }
  return out;
}

export function useReleases(): Record<string, Release> {
  const [releases, set] = useState(known);
  useEffect(() => {
    const stop = new AbortController();
    fetch("/api/releases", { signal: stop.signal })
      .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? (r.json() as Promise<Fresh>) : null))
      .then((fresh) => fresh && set((now) => merge(now, fresh)))
      .catch(() => {
        // the versions known at build time stay
      });
    return () => stop.abort();
  }, []);
  return releases;
}
