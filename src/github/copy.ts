/** The copy of each project's texts the pages are built from. Read at build time only. */
import type { Project } from "../content/projects";
import { type Docs, parse } from "./parse";
import { FILES, filesOf, type Source, upTo } from "./source";

const kept = import.meta.glob<string>("../content/github/**/*.md", { query: "?raw", import: "default", eager: true });

export function docsOf(p: Project): Docs {
  const s: Source = {};
  for (const key of filesOf(p)) {
    const text = kept[`../content/github/${p.repo}/${FILES[key].split("/").at(-1)}`];
    if (text !== undefined) s[key] = text;
  }
  return parse(upTo(s, p.release?.version), p.repo);
}
