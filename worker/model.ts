import { MAX_TOKENS } from "./spend.ts";
import { type Piece, pieces } from "./stream.ts";

/**
 * The chat's model (D80): Gemma 4 on Cloudflare's Workers AI, which the Worker reaches from inside, without a key.
 * It thinks no steps ahead of an answer: the facts stand in the prompt, and thinking doubles what a question costs.
 */
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
/** The longest an answer may take, from the question to its last word. */
const LONGEST = 25_000;

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}
export const isOpen = (env: Env): boolean => !!(env.AI || env.MODEL_URL);

export async function* say(env: Env, messages: Message[]): AsyncGenerator<Piece> {
  const stop = AbortSignal.timeout(LONGEST);
  const input = { messages, stream: true, max_completion_tokens: MAX_TOKENS, temperature: 0.2, chat_template_kwargs: { enable_thinking: false } } as const;
  if (env.MODEL_URL) {
    const r = await fetch(env.MODEL_URL, { method: "POST", body: JSON.stringify(input), signal: stop });
    if (!r.ok || !r.body) throw new Error(`the stand-in: ${r.status}`);
    yield* pieces(r.body);
  } else {
    const body = (await env.AI!.run(MODEL, input, { signal: stop })) as unknown;
    if (!(body instanceof ReadableStream)) throw new Error("the model sent no stream");
    yield* pieces(body as ReadableStream<Uint8Array>, stop);
  }
}
