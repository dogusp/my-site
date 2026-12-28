/**
 * The chat's ceiling (D57), as plain arithmetic. Money is counted in billionths of a dollar, so that a
 * token's price is a whole number.
 */
export const DAILY_CEILING = 1_000_000_000; // 1 USD
export const PER_MINUTE = 8;
export const PER_DAY = 60;

/** Claude Haiku 5.5, prompts up to 100,000 tokens, per token (checked 2026-12-28). */
const PRICE = { input: 100, cacheWrite: 125, cacheRead: 10, output: 500 };

export interface Usage {
  input_tokens: number;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
  output_tokens: number;
}

export const cost = (u: Usage): number =>
  u.input_tokens * PRICE.input +
  (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
  (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
  u.output_tokens * PRICE.output;

/**
 * The most a request can cost, put aside before it is sent: a token is at least one byte, so the bytes
 * bound the input. An answer that is broken off keeps this amount, because its real cost is unknown.
 */
export const worst = (inputBytes: number, maxTokens: number): number => inputBytes * PRICE.cacheWrite + maxTokens * PRICE.output;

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
