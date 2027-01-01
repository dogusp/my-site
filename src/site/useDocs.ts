import { useEffect, useState } from "react";
import type { Project } from "../content/projects";
import type { Docs } from "../github/parse";
import type { Source } from "../github/source";

const kept = new Map<string, Docs>();
const json = async <T,>(url: string, signal: AbortSignal): Promise<T | null> => {
  const r = await fetch(url, { signal });
  return r.ok && r.headers.get("content-type")?.includes("json") ? ((await r.json()) as T) : null;
};

/**
 * What a project's page says: first as it was when the site was built, then as it is on GitHub now. The reader
 * of Markdown loads only when GitHub has something newer. `version` is the one that can be downloaded.
 */
export function useDocs(p: Project, built: Docs | null, version?: string): Docs | null {
  const [docs, set] = useState<Docs | null>(() => kept.get(p.repo) ?? built);
  useEffect(() => {
    const stop = new AbortController();
    const show = (d: Docs) => {
      kept.set(p.repo, d);
      if (!stop.signal.aborted) set(d);
    };
    void (async () => {
      let have = kept.get(p.repo) ?? built;
      try {
        if (!have) {
          have = await json<Docs>(`/data/${p.repo}.json`, stop.signal);
          if (have) show(have);
        }
      } catch {
        // no copy: GitHub may still answer
      }
      try {
        const now = await json<Source>(`/api/docs/${p.repo}`, stop.signal);
        const { mark, upTo } = await import("../github/source");
        const fresh = now && upTo(now, version);
        if (fresh && Object.values(fresh).some(Boolean) && mark(fresh) !== have?.mark) {
          have = (await import("../github/parse")).parse(fresh, p.repo);
          show(have);
        }
      } catch {
        // the copy stays
      }
      // neither the copy nor GitHub: the page then says what the site itself knows
      if (!have && !stop.signal.aborted) set({ mark: "", sections: [], roadmap: [] });
    })();
    return () => stop.abort();
  }, [p, built, version]);
  return docs;
}
