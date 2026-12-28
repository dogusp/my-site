import Anthropic from "@anthropic-ai/sdk";
import { PROJECTS } from "../src/content/projects.ts";
import { read } from "../src/github/source.ts";
import { messages, readAsk, SYSTEM, topicReader } from "./prompt.ts";
import { latest } from "./releases.ts";
import { cost, visitorOf, worst } from "./spend.ts";

export { Ledger } from "./Ledger.ts";

/** Thinking counts too; an answer itself is a few sentences. */
const MAX_TOKENS = 1500;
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
      if (request.method === "GET") return json({ open: !!env.ANTHROPIC_API_KEY });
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
  if (!env.ANTHROPIC_API_KEY) return json({ error: "closed" }, 503);
  const raw = await request.text();
  let body: unknown;
  try {
    body = raw.length > MAX_BODY ? null : JSON.parse(raw);
  } catch {
    body = null;
  }
  const ask = readAsk(body);
  if (!ask) return json({ error: "question" }, 400);

  const turns = messages(ask);
  const reserved = worst(new TextEncoder().encode(SYSTEM + JSON.stringify(turns)).length, MAX_TOKENS);
  const ledger = env.LEDGER.getByName("chat");
  const day = await ledger.reserve(visitorOf(request.headers.get("cf-connecting-ip") ?? "unknown"), reserved);
  if (!day) return json({ error: "limit" }, 429);

  // no retries: each could cost again, and the page has its prepared answers (D56)
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 0, timeout: 20_000 });
  const stream = client.messages.stream({
    model: "claude-haiku-5-5",
    max_tokens: MAX_TOKENS,
    output_config: { effort: "low" },
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    messages: turns,
  });

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const out = writable.getWriter();
  const send = (part: object) => out.write(new TextEncoder().encode(JSON.stringify(part) + "\n"));
  const answer = async () => {
    const read = topicReader();
    const pass = async (part: { show?: string; text?: string }) => {
      if (part.show || part.text) await send(part);
    };
    try {
      for await (const e of stream) {
        if (e.type === "content_block_delta" && e.delta.type === "text_delta") await pass(read(e.delta.text));
      }
      const done = await stream.finalMessage();
      await ledger.settle(day, reserved, cost(done.usage));
      await pass(read("", true));
      if (done.stop_reason !== "end_turn" && done.stop_reason !== "max_tokens") await send({ error: "refused" });
      await out.close();
    } catch (e) {
      stream.abort();
      // refused with a status before it began: nothing was charged
      if (e instanceof Anthropic.APIError && e.status) await ledger.settle(day, reserved, 0);
      // the kind of failure for the Worker's log; never the question
      console.error("chat:", e instanceof Anthropic.APIError ? `${e.name} ${e.status ?? ""}` : e instanceof Error ? e.name : "unknown");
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
  return { body: Object.fromEntries(found.filter(([, r]) => r)), whole: found.every(([, r]) => r !== undefined) };
}
