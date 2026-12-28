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
