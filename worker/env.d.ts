interface Env {
  LEDGER: DurableObjectNamespace<import("./Ledger.ts").Ledger>;
  /** A secret of the Worker; the owner enters it at Cloudflare. */
  ANTHROPIC_API_KEY: string;
  /** Only the tests set it, to a server that stands in for Anthropic. */
  ANTHROPIC_BASE_URL?: string;
}
