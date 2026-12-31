import { describe, expect, it } from "vitest";
import { STEPS } from "../../src/content/cv";
import { messages, readAsk, SYSTEM, topicReader } from "../../worker/prompt";
import { dateIn, filesIn, latest, tagIn } from "../../worker/releases";
import { hurried, type Piece, pieces } from "../../worker/stream";
import { cost, DAILY_CEILING, MAX_TOKENS, visitorOf, worst } from "../../worker/spend";

describe("the chat's prompt", () => {
  it("never tells the model a draft", () => {
    for (const s of STEPS) if (s.detail?.draft) for (const text of s.detail.did) expect(SYSTEM).not.toContain(text);
    expect(SYSTEM).not.toMatch(/\b00\b|undefined|null|To be added/);
  });
  it("takes only what the page sends", () => {
    expect(readAsk({ q: " hi " })).toEqual({ q: "hi", past: [] });
    for (const bad of [null, "x", {}, { q: 1 }, { q: "  " }, { q: "x".repeat(401) }, { q: "a", past: [{ q: "b" }] }, { q: "a", past: [null] }]) expect(readAsk(bad)).toBeNull();
    const long = readAsk({ q: "a", past: Array(9).fill({ q: "b", a: "c".repeat(5000) }) })!;
    expect(long.past).toHaveLength(4);
    expect(long.past[0].a).toHaveLength(1200);
    expect(messages(long).map((m) => m.role)).toEqual(["user", "assistant", "user", "assistant", "user", "assistant", "user", "assistant", "user"]);
  });
  const read = (...parts: string[]) => {
    const r = topicReader();
    const got = [...parts.map((p) => r(p)), r("", true)];
    return { show: got.find((g) => g.show)?.show, text: got.map((g) => g.text ?? "").join("") };
  };
  it("takes the topic line off, however the stream cuts it", () => {
    const whole = "[[kde]]\nIt is a theme.";
    for (let i = 1; i < whole.length; i++) expect(read(whole.slice(0, i), whole.slice(i))).toEqual({ show: "kde", text: "It is a theme." });
    expect(read(...whole)).toEqual({ show: "kde", text: "It is a theme." });
    expect(read("[[none]]\n\nNo.")).toEqual({ show: undefined, text: "No." });
    expect(read("[[made]] up")).toEqual({ show: undefined, text: "up" });
    expect(read("Plain answer")).toEqual({ show: undefined, text: "Plain answer" });
    expect(read("[1] is a list")).toEqual({ show: undefined, text: "[1] is a list" });
    expect(read("[[kde]]")).toEqual({ show: "kde", text: "" });
  });
});

describe("the ceiling", () => {
  it("counts as Cloudflare does", () => {
    // what Workers AI itself said for one question: 2570 tokens in, 30 out, 24.18 neurons
    expect(cost({ input: 2570, output: 30 }) / 1e6).toBeCloseTo(24.18, 2);
  });
  it("stays inside the free 10,000 neurons, whatever a question costs, with room for hundreds a day", () => {
    const bytes = new TextEncoder().encode(SYSTEM).length;
    expect(DAILY_CEILING).toBeLessThan(10_000e6);
    expect(worst(bytes, MAX_TOKENS)).toBeGreaterThan(cost({ input: bytes / 2, output: MAX_TOKENS }));
    expect(DAILY_CEILING / cost({ input: bytes / 3, output: 100 })).toBeGreaterThan(250);
  });
  it("sees one visitor behind every address of a /64", () => {
    expect(visitorOf("192.0.2.1")).toBe("192.0.2.1");
    expect(visitorOf("2001:db8:0:1:aaaa::1")).toBe(visitorOf("2001:0DB8:0000:0001:bbbb:cccc:dddd:eeee"));
    expect(visitorOf("2001:db8::1")).toBe("2001:db8:0:0::/64");
    expect(visitorOf("2001:db8:0:2::1")).not.toBe(visitorOf("2001:db8:0:1::1"));
  });
});

describe("the releases", () => {
  const feed = `<feed><updated>2026-01-01T00:00:00Z</updated>
    <entry><updated>2027-02-02T10:00:00Z</updated><link rel="alternate" href="https://github.com/dogusp/my-kde/releases/tag/v3.0.0-rc1"/></entry>
    <entry><updated>2026-12-23T06:32:26Z</updated><link rel="alternate" href="https://github.com/dogusp/my-kde/releases/tag/v2.9.0"/></entry></feed>`;
  it("reads the tag and its day", () => {
    expect(tagIn("https://github.com/dogusp/my-kde/releases/tag/v2.9.0")).toBe("v2.9.0");
    expect(tagIn("https://github.com/dogusp/my-cm/releases")).toBeNull();
    expect(dateIn(feed, "v2.9.0")).toBe("2026-12-23");
    expect(dateIn(feed, "v9")).toBeNull();
  });
  const row = (tag: string, name: string, size: string) => `<li class="Box-row"><a href="/dogusp/asya-mail/releases/download/${tag}/${name}"><span>${name}</span></a><span>sha256:12</span> <span class="x">${size}</span></li>`;
  const list = `<ul>${row("v2.9.0", "a-1.0-x86_64-setup.exe", "119 MB")}${row("v2.9.0", "a%2B1.flatpak", "28.5 MB")}<li><a href="/dogusp/asya-mail/archive/refs/tags/v2.9.0.zip">Source code</a></li></ul>`;
  it("reads a release's files, and tells none from unknown", () => {
    expect(filesIn(list)).toEqual([{ name: "a-1.0-x86_64-setup.exe", size: "119 MB" }, { name: "a+1.flatpak", size: "28.5 MB" }]);
    expect(filesIn('<li><a href="/dogusp/asya-kde/archive/refs/tags/v3.0.0.zip">Source code</a></li>')).toEqual([]);
    expect(filesIn("<html>Something went wrong</html>")).toBeUndefined();
  });
  it("tells the files with the version, and the version alone when their list fails", async () => {
    const github = (files: () => Response) => (async (url: string, init: RequestInit) =>
      init.method === "HEAD" ? new Response(null, { status: 302, headers: { location: "https://github.com/dogusp/asya-mail/releases/tag/v2.9.0" } }) : url.includes("/expanded_assets/v2.9.0") ? files() : new Response(feed)) as unknown as typeof fetch;
    expect((await latest("asya-mail", github(() => new Response(list))))?.files).toHaveLength(2);
    expect(await latest("asya-mail", github(() => new Response("", { status: 500 })))).toEqual({ version: "v2.9.0", date: "2026-12-23" });
    expect(await latest("asya-mail", github(() => { throw new Error("gone"); }))).toEqual({ version: "v2.9.0", date: "2026-12-23" });
  });
  it("asks for the latest, not the newest preview", async () => {
    const get = (async (_: string, init: RequestInit) =>
      init.method === "HEAD" ? new Response(null, { status: 302, headers: { location: "https://github.com/dogusp/my-kde/releases/tag/v2.9.0" } }) : new Response(feed)) as unknown as typeof fetch;
    expect(await latest("my-kde", get)).toEqual({ version: "v2.9.0", date: "2026-12-23" });
  });
  it("follows a renamed repository, and nothing that leads elsewhere", async () => {
    const via = (first: string) => (async (url: string, init: RequestInit) => {
      if (init.method !== "HEAD") return new Response(feed);
      const renamed = url.includes("/asya-kde/");
      return new Response(null, { status: renamed ? 302 : 301, headers: { location: renamed ? "https://github.com/dogusp/asya-kde/releases/tag/v2.9.0" : first } });
    }) as unknown as typeof fetch;
    expect(await latest("my-kde", via("https://github.com/dogusp/asya-kde/releases/latest"))).toEqual({ version: "v2.9.0", date: "2026-12-23" });
    expect(await latest("my-kde", via("https://example.org/dogusp/asya-kde/releases/latest"))).toBeNull();
  });
});

describe("the model's stream", () => {
  const events = [
    { choices: [{ delta: { content: "", reasoning_content: null }, finish_reason: null }], usage: { prompt_tokens: 2570, completion_tokens: 0 } },
    { choices: [{ delta: { content: "Kısa " }, finish_reason: null }], usage: { prompt_tokens: 0, completion_tokens: 1 } },
    { choices: [{ delta: { content: "cevap." }, finish_reason: null }], usage: { prompt_tokens: 0, completion_tokens: 1 } },
    { choices: [{ delta: {}, finish_reason: "stop" }], usage: { prompt_tokens: 0, completion_tokens: 0 } },
    { choices: [], usage: { prompt_tokens: 0, completion_tokens: 1 } },
    { response: "", usage: { prompt_tokens: 2570, completion_tokens: 30 } },
  ];
  const bytes = new TextEncoder().encode(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("") + "data: [DONE]\n\n");
  const read = async (size: number, stop?: AbortSignal, close = true) => {
    const body = new ReadableStream<Uint8Array>({ start(c) { for (let i = 0; i < bytes.length; i += size) c.enqueue(bytes.slice(i, i + size)); if (close) c.close(); } });
    const got = [];
    for await (const p of pieces(body, stop)) got.push(p);
    return got;
  };
  it("is read the same however it is cut, and its cost is counted once", async () => {
    for (const size of [1, 7, 64, 5000]) expect(await read(size)).toEqual([{ text: "Kısa " }, { text: "cevap." }, { end: "stop" }, { used: { input: 2570, output: 30 } }]);
  });
  it("is given up when it hangs", async () => {
    await expect(read(64, AbortSignal.timeout(30), false)).rejects.toThrow();
  });
});

describe("a request that hangs", () => {
  /** Each request in turn: how long it stays silent, then what it says. */
  const model = (...plan: { wait: number; say?: string }[]) => {
    const stopped: number[] = [];
    let n = 0;
    const start = async function* (stop: AbortSignal): AsyncGenerator<Piece> {
      const i = n++;
      stop.addEventListener("abort", () => stopped.push(i));
      await new Promise((r) => setTimeout(r, plan[i].wait));
      if (!plan[i].say) throw new Error(`request ${i} failed`);
      yield { text: plan[i].say };
      yield { end: "stop" };
    };
    return { start, stopped, asked: () => n };
  };
  const all = async (g: AsyncGenerator<Piece>) => (await Array.fromAsync(g)).map((p) => p.text ?? p.end);
  it("is asked again, and the first to speak is heard alone", async () => {
    const m = model({ wait: 400, say: "late" }, { wait: 5, say: "soon" });
    let times = 0;
    expect(await all(hurried(m.start, 30, (n) => (times = n)))).toEqual(["soon", "stop"]);
    expect(times).toBe(2);
    expect(m.stopped).toContain(0);
  });
  it("may still win, also when the second one fails", async () => {
    expect(await all(hurried(model({ wait: 80, say: "first" }, { wait: 5 }).start, 20))).toEqual(["first", "stop"]);
  });
  it("is asked once when it speaks in time or fails at once", async () => {
    const quick = model({ wait: 1, say: "quick" });
    expect(await all(hurried(quick.start, 100))).toEqual(["quick", "stop"]);
    const broken = model({ wait: 1 });
    await expect(all(hurried(broken.start, 100))).rejects.toThrow();
    expect([quick.asked(), broken.asked()]).toEqual([1, 1]);
  });
});
