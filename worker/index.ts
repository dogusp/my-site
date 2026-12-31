import { PROJECTS } from "../src/content/projects.ts";
import { read } from "../src/github/source.ts";
import { isOpen, say } from "./model.ts";
import { messages, readAsk, SYSTEM, topicReader } from "./prompt.ts";
import { latest } from "./releases.ts";
import { cost, MAX_TOKENS, visitorOf, worst } from "./spend.ts";

export { Ledger } from "./Ledger.ts";

const MAX_BODY = 16_000;
const HOUR = 3600;

const json = (body: unknown, status = 200, cache = "no-store") =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": cache, "x-content-type-options": "nosniff" } });

/** The site's API (D56, D59). Everything else is a file, which Cloudflare serves without this Worker. */
export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat") {
      // the page asks first whether the model answers, and says so under the box
      if (request.method === "GET") return json({ open: isOpen(env) });
      if (request.method !== "POST") return json({ error: "method" }, 405);
      // only this site's own page may ask: another site must not spend the budget
      if (request.headers.get("origin") !== url.origin) return json({ error: "origin" }, 403);
      return chat(request, env, ctx);
    }
    if (url.pathname === "/api/releases") {
      if (request.method !== "GET") return json({ error: "method" }, 405);
      return kept(url, ctx, releases);
    }
    const project = PROJECTS.find((p) => url.pathname === `/api/docs/${p.repo}`);
    if (project) {
      if (request.method !== "GET") return json({ error: "method" }, 405);
      return kept(url, ctx, async () => {
        try {
          return { body: await read(project, (...a) => fetch(...a)), whole: true };
        } catch (e) {
          console.error("docs:", e instanceof Error ? e.message : "unknown");
          return { body: {}, whole: false };
        }
      });
    }
    return json({ error: "not found" }, 404);
  },
} satisfies ExportedHandler<Env>;

async function chat(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (!isOpen(env)) return json({ error: "closed" }, 503);
  const raw = await request.text();
  let body: unknown;
  try {
    body = raw.length > MAX_BODY ? null : JSON.parse(raw);
  } catch {
    body = null;
  }
  const ask = readAsk(body);
  if (!ask) return json({ error: "question" }, 400);

  const turns = [{ role: "system" as const, content: SYSTEM }, ...messages(ask)];
  // twice, for a request that hangs is sent again
  const reserved = 2 * worst(new TextEncoder().encode(JSON.stringify(turns)).length, MAX_TOKENS);
  const ledger = env.LEDGER.getByName("chat");
  const day = await ledger.reserve(visitorOf(request.headers.get("cf-connecting-ip") ?? "unknown"), reserved);
  if (!day) return json({ error: "limit" }, 429);

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const out = writable.getWriter();
  const send = (part: object) => out.write(new TextEncoder().encode(JSON.stringify(part) + "\n"));
  const answer = async () => {
    const read = topicReader();
    const pass = async (part: { show?: string; text?: string }) => {
      if (part.show || part.text) await send(part);
    };
    try {
      let end: string | undefined;
      let times = 1;
      for await (const p of say(env, turns, (n) => (times = n))) {
        if (p.text) await pass(read(p.text));
        end = p.end ?? end;
        if (p.used) await ledger.settle(day, reserved, times * cost(p.used));
      }
      await pass(read("", true));
      if (end !== "stop" && end !== "length") await send({ error: "refused" });
      await out.close();
    } catch (e) {
      // the kind of failure for the Worker's log; never the question
      console.error("chat:", e instanceof Error ? e.name : "unknown");
      // the visitor may be gone already, and then there is no one to tell
      await send({ error: "failed" }).then(() => out.close()).catch(() => {});
    }
  };
  ctx.waitUntil(answer());
  return new Response(readable, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
}

/** An answer made from GitHub, kept for an hour; after a failure GitHub is asked sooner, and the page keeps what it was built with. */
async function kept(url: URL, ctx: ExecutionContext, make: () => Promise<{ body: object; whole: boolean }>): Promise<Response> {
  // the address without its query, or every made-up query would ask GitHub again
  const key = new Request(url.origin + url.pathname);
  const found = await caches.default.match(key);
  if (found) return found;
  const { body, whole } = await make();
  const response = json(body, 200, `public, max-age=${whole ? HOUR : 300}`);
  ctx.waitUntil(caches.default.put(key, response.clone()));
  return response;
}

async function releases() {
  const found = await Promise.all(
    PROJECTS.map(async ({ repo }) => {
      try {
        return [repo, await latest(repo, (...a) => fetch(...a))] as const;
      } catch {
        return [repo, undefined] as const;
      }
    }),
  );
  return { body: Object.fromEntries(found.filter(([, r]) => r)), whole: found.every(([, r]) => r === null || r?.files) };
}
