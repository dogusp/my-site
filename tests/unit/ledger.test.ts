import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DAILY_CEILING, PER_DAY, PER_MINUTE } from "../../worker/spend";

vi.mock("cloudflare:workers", () => ({ DurableObject: class { constructor(public ctx: unknown) {} } }));

/** The Ledger on Node's own SQLite, with the one call it makes of Cloudflare's. */
async function ledger() {
  const db = new DatabaseSync(":memory:");
  const exec = (q: string, ...v: (string | number)[]) => {
    const rows = db.prepare(q).all(...v);
    return { toArray: () => rows };
  };
  const { Ledger } = (await import("../../worker/Ledger" as string)) as {
    Ledger: new (ctx: unknown, env: unknown) => { reserve(v: string, n: number): Promise<string | null>; settle(d: string, r: number, c: number): Promise<void> };
  };
  return { book: new Ledger({ storage: { sql: { exec } } }, {}), db };
}

beforeEach(() => void vi.useFakeTimers({ now: Date.UTC(2026, 11, 28, 23, 50), toFake: ["Date"] }));
afterEach(() => void vi.useRealTimers());

describe("the day's ledger (D57)", () => {
  it("stops at the ceiling, makes room when an answer cost less, and starts again the next day", async () => {
    const { book } = await ledger();
    const half = DAILY_CEILING / 2;
    expect(await book.reserve("a", half)).toBe("2026-12-28");
    expect(await book.reserve("b", half)).toBe("2026-12-28");
    expect(await book.reserve("c", 1)).toBeNull();
    await book.settle("2026-12-28", half, 1000);
    expect(await book.reserve("c", half - 1000)).toBe("2026-12-28");
    expect(await book.reserve("d", 1)).toBeNull();
    vi.setSystemTime(Date.UTC(2026, 11, 29, 0, 1));
    expect(await book.reserve("d", DAILY_CEILING)).toBe("2026-12-29");
    // yesterday's answer ends today: today's count is not touched
    await book.settle("2026-12-28", half, 0);
    expect(await book.reserve("e", 1)).toBeNull();
  });
  it("holds the ceiling when many ask at the same moment", async () => {
    const { book } = await ledger();
    const all = await Promise.all(Array.from({ length: 30 }, (_, i) => book.reserve(`v${i}`, DAILY_CEILING / 10)));
    expect(all.filter(Boolean)).toHaveLength(10);
  });
  it("limits each visitor by the minute and by the day", async () => {
    vi.setSystemTime(Date.UTC(2026, 11, 28, 8, 0));
    const { book } = await ledger();
    let taken = 0;
    for (let minute = 0; minute < 20; minute++) {
      vi.setSystemTime(Date.UTC(2026, 11, 28, 8, minute));
      let now = 0;
      for (let i = 0; i < PER_MINUTE + 3; i++) if (await book.reserve("a", 1)) now++;
      expect(now).toBeLessThanOrEqual(PER_MINUTE);
      taken += now;
    }
    expect(taken).toBe(PER_DAY);
    expect(await book.reserve("b", 1)).not.toBeNull();
  });
  it("keeps no address", async () => {
    const { book, db } = await ledger();
    await book.reserve("192.0.2.77", 1);
    expect(JSON.stringify(db.prepare("SELECT * FROM visitor").all())).not.toContain("192.0.2.77");
  });
});
