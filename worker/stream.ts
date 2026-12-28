/** Reads what Workers AI streams: chat completion chunks as server-sent events. */
export interface Used {
  input: number;
  output: number;
}
export interface Piece {
  text?: string;
  /** Why the answer ended. */
  end?: string;
  used?: Used;
}

interface Chunk {
  choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
  /** On every chunk, for that chunk alone; once more at the end, without choices, for the whole answer. */
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

/** The stream's events, one JSON object on a `data:` line each. */
export async function* pieces(body: ReadableStream<Uint8Array>, stop?: AbortSignal): AsyncGenerator<Piece> {
  const reader = body.pipeThrough(new TextDecoderStream() as ReadableWritablePair<string, Uint8Array>).getReader();
  const late = () => void reader.cancel().catch(() => {});
  stop?.addEventListener("abort", late);
  let rest = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      stop?.throwIfAborted();
      if (done) return;
      rest += value;
      const lines = rest.split("\n");
      rest = lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data: {")) continue;
        const c = JSON.parse(line.slice(6)) as Chunk;
        const choice = c.choices?.[0];
        if (choice?.delta?.content) yield { text: choice.delta.content };
        if (choice?.finish_reason) yield { end: choice.finish_reason };
        if (!c.choices && c.usage) yield { used: { input: c.usage.prompt_tokens ?? 0, output: c.usage.completion_tokens ?? 0 } };
      }
    }
  } finally {
    stop?.removeEventListener("abort", late);
    late();
  }
}

/**
 * Workers AI lets a request wait in its queue now and then, for ten seconds and more, while the next one is answered
 * at once. So a request that stays silent for `after` milliseconds gets a second one beside it: the first to speak
 * is heard, the other is stopped. One that fails before that is not tried again.
 */
export async function* hurried(start: (stop: AbortSignal) => AsyncGenerator<Piece>, after: number, tried: (times: number) => void = () => {}): AsyncGenerator<Piece> {
  const begin = () => {
    const stop = new AbortController();
    const pieces = start(stop.signal);
    return { stop, pieces, first: pieces.next() };
  };
  const runs = [begin()];
  tried(1);
  let timer = 0;
  const silent = new Promise<null>((r) => (timer = setTimeout(() => r(null), after) as unknown as number));
  try {
    if ((await Promise.race([runs[0].first, silent])) === null) {
      runs.push(begin());
      tried(2);
    }
    const { run, piece } = await Promise.any(runs.map(async (run) => ({ run, piece: await run.first })));
    for (const r of runs) if (r !== run) r.stop.abort();
    if (piece.done) return;
    yield piece.value;
    yield* run.pieces;
  } finally {
    clearTimeout(timer);
    for (const r of runs) r.stop.abort();
  }
}
