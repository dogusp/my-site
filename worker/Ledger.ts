import { DurableObject } from "cloudflare:workers";
import { DAILY_CEILING, dayOf, PER_DAY, PER_MINUTE } from "./spend.ts";

/**
 * What the chat has spent today and how often each visitor asked (D57): one object for the whole world,
 * so the ceiling holds everywhere at once. A visitor is kept as a hash salted with a random value that is
 * thrown away with the day; no address and no question is stored.
 */
export class Ledger extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS day (day TEXT PRIMARY KEY, spent INTEGER NOT NULL, salt TEXT NOT NULL)");
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS visitor (who TEXT PRIMARY KEY, today INTEGER NOT NULL, minute INTEGER NOT NULL, inMinute INTEGER NOT NULL)");
  }

  /** Puts `amount` aside if the day and the visitor have room; null when they have not. */
  async reserve(visitor: string, amount: number): Promise<string | null> {
    const sql = this.ctx.storage.sql;
    const now = Date.now();
    const day = dayOf(now);
    let row = sql.exec<{ spent: number; salt: string }>("SELECT spent, salt FROM day WHERE day = ?", day).toArray()[0];
    if (!row) {
      row = { spent: 0, salt: crypto.randomUUID() };
      sql.exec("DELETE FROM day");
      sql.exec("DELETE FROM visitor");
      sql.exec("INSERT INTO day VALUES (?, 0, ?)", day, row.salt);
    }
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(row.salt + visitor));
    const who = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");

    // from here to the end nothing waits, so no other request comes between the look and the write
    const spent = sql.exec<{ spent: number }>("SELECT spent FROM day WHERE day = ?", day).toArray()[0]?.spent;
    if (spent === undefined || spent + amount > DAILY_CEILING) return null;
    const minute = Math.floor(now / 60_000);
    const seen = sql.exec<{ today: number; minute: number; inMinute: number }>("SELECT today, minute, inMinute FROM visitor WHERE who = ?", who).toArray()[0];
    const inMinute = seen?.minute === minute ? seen.inMinute : 0;
    if ((seen?.today ?? 0) >= PER_DAY || inMinute >= PER_MINUTE) return null;
    sql.exec("INSERT OR REPLACE INTO visitor VALUES (?, ?, ?, ?)", who, (seen?.today ?? 0) + 1, minute, inMinute + 1);
    sql.exec("UPDATE day SET spent = spent + ? WHERE day = ?", amount, day);
    return day;
  }

  /** The answer is complete: the real cost takes the place of what was put aside. */
  async settle(day: string, reserved: number, real: number): Promise<void> {
    this.ctx.storage.sql.exec("UPDATE day SET spent = MAX(0, spent - ? + ?) WHERE day = ?", reserved, real, day);
  }
}
