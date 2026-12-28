import { describe, expect, it } from "vitest";
import { STEPS } from "../../src/content/cv";
import { messages, readAsk, SYSTEM, topicReader } from "../../worker/prompt";
import { dateIn, latest, tagIn } from "../../worker/releases";
import { cost, DAILY_CEILING, visitorOf, worst } from "../../worker/spend";

describe("the chat's prompt", () => {
  it("never tells the model an example", () => {
    for (const s of STEPS.filter((x) => x.example)) for (const text of [...s.did, ...s.results.map((r) => r.label)]) expect(SYSTEM).not.toContain(text);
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
  it("counts a million tokens at the list price", () => {
    expect(cost({ input_tokens: 1e6, output_tokens: 1e6 })).toBe(600_000_000);
    expect(cost({ input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 1e6, cache_creation_input_tokens: 1e6 })).toBe(135_000_000);
  });
  it("puts aside at least what an answer can cost, and leaves room for hundreds a day", () => {
    const bytes = new TextEncoder().encode(SYSTEM).length;
    expect(worst(bytes, 1500)).toBeGreaterThan(cost({ input_tokens: 0, cache_creation_input_tokens: bytes, output_tokens: 1500 }) - 1);
    expect(DAILY_CEILING / worst(bytes, 1500)).toBeGreaterThan(300);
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
