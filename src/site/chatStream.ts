/** The chat's Worker as the page hears it: one JSON object a line (`src/worker/`). */
export interface Part {
  text?: string;
  /** The prepared answer whose cards and suggestions fit this one. */
  show?: string;
}

export interface Past {
  q: string;
  a: string;
}

/** Whether the Worker has a model to ask. Any doubt is a no: then no question leaves the browser. */
export async function isOpen(signal: AbortSignal): Promise<boolean> {
  try {
    const r = await fetch("/api/chat", { signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]) });
    return r.ok && ((await r.json()) as { open?: unknown }).open === true;
  } catch {
    return false;
  }
}

/** Longest silence before the prepared answers take over; the first words take about a second. */
const PATIENCE = 7_000;

export async function* stream(q: string, past: Past[], signal: AbortSignal): AsyncGenerator<Part> {
  const quiet = new AbortController();
  let timer = setTimeout(() => quiet.abort(), PATIENCE);
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ q, past: past.slice(-4) }),
      signal: AbortSignal.any([signal, quiet.signal]),
    });
    if (!r.ok || !r.body || !r.headers.get("content-type")?.includes("application/x-ndjson")) throw new Error(`chat: ${r.status}`);
    const lines = r.body.pipeThrough(new TextDecoderStream()).getReader();
    let rest = "";
    for (;;) {
      const { done, value } = await lines.read();
      clearTimeout(timer);
      timer = setTimeout(() => quiet.abort(), PATIENCE);
      rest += value ?? "";
      const full = rest.split("\n");
      rest = done ? "" : full.pop()!;
      for (const line of full) {
        if (!line) continue;
        const part = JSON.parse(line) as Part & { error?: string };
        if (part.error) throw new Error(part.error);
        yield part;
      }
      if (done) return;
    }
  } finally {
    clearTimeout(timer);
  }
}
