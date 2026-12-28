/** The built site as Cloudflare serves it (wrangler dev), with an empty ledger and the stand-in for Anthropic. */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const state = mkdtempSync(join(tmpdir(), "my-site-e2e-"));
const site = spawn(
  "npx",
  ["wrangler", "dev", "--port", "4322", "--ip", "127.0.0.1", "--persist-to", state, "--var", "ANTHROPIC_API_KEY:test", "--var", "ANTHROPIC_BASE_URL:http://127.0.0.1:4323", "--show-interactive-dev-session=false"],
  { stdio: "inherit", env: { ...process.env, WRANGLER_SEND_METRICS: "false" } },
);
const stop = () => site.kill("SIGTERM");
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
site.on("exit", (code) => {
  rmSync(state, { recursive: true, force: true });
  process.exit(code ?? 0);
});
