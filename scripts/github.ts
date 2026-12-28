/** Takes the projects' texts from GitHub into src/content/github, for the next build (D67): npm run github. */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PROJECTS } from "../src/content/projects.ts";
import { FILES, read, type Source } from "../src/github/source.ts";

const out = join(import.meta.dirname, "..", "src", "content", "github");
// all of them first: a failure leaves the copy as it is
const all = await Promise.all(PROJECTS.map(async (p) => [p.repo, await read(p, fetch)] as const));
rmSync(out, { recursive: true, force: true });
for (const [repo, source] of all) {
  const names = Object.keys(source) as (keyof Source)[];
  mkdirSync(join(out, repo), { recursive: true });
  for (const key of names) writeFileSync(join(out, repo, FILES[key].split("/").at(-1)!), source[key]!);
  console.log(`${repo}: ${names.map((n) => `${n} ${source[n]!.length}`).join(", ") || "nothing yet"}`);
}
