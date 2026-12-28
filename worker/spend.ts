/**
 * The chat's ceiling (D57, D80), as plain arithmetic. Workers AI counts in neurons and gives an account 10,000 of
 * them a day; past that a free account gets errors and a paid one a bill, so the chat stops before. Counted in
 * millionths of a neuron, so that a token's price is a whole number.
 */
export const DAILY_CEILING = 9_000_000_000;
export const PER_MINUTE = 8;
export const PER_DAY = 40;

/** An answer is one to three sentences. */
export const MAX_TOKENS = 400;

/** Gemma 4 26B, per token (checked 2026-12-28). */
const PRICE = { input: 9_091, output: 27_273 };

export const cost = (u: { input: number; output: number }): number => u.input * PRICE.input + u.output * PRICE.output;

/**
 * The most a request can cost, put aside before it is sent: a token is at least one byte, so the bytes
 * bound the input. An answer that is broken off keeps this amount, because its real cost is unknown.
 */
export const worst = (inputBytes: number, maxTokens: number): number => cost({ input: inputBytes, output: maxTokens });

/** The UTC day, which is also when the count starts again. */
export const dayOf = (now: number): string => new Date(now).toISOString().slice(0, 10);

/** One address is one visitor; an IPv6 visitor owns a whole /64. */
export function visitorOf(ip: string): string {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const all = ip.includes("::") ? [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left;
  return all.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}
