interface Env {
  LEDGER: DurableObjectNamespace<import("./Ledger.ts").Ledger>;
  /** Cloudflare's Workers AI. Without it, as in the "offline" environment, the chat is closed. */
  AI?: Ai;
  /** Only the tests set it, to a server that stands in for the model. */
  MODEL_URL?: string;
}
