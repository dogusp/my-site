import { readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Removes what an earlier run left in `dir` and this run did not write again (older than `since`).
 * The scripts overwrite their outputs in place instead of clearing the folder first: a running dev
 * server keeps a list of public files and does not notice a folder that was removed and made again.
 */
export function prune(dir: string, since: number): number {
  let removed = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      removed += prune(path, since);
      if (readdirSync(path).length === 0) rmSync(path, { recursive: true });
    } else if (statSync(path).mtimeMs < since) {
      rmSync(path);
      removed++;
    }
  }
  return removed;
}
