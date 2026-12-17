import { describe, expect, it } from "vitest";
import { decade, monthGrid } from "../../src/desktop/BarPopups";
import { lockParts } from "../../src/desktop/Lock";

describe("the clock's calendar (D32)", () => {
  it("lays December 2026 out from Monday 30 November, as reference/10 shows", () => {
    const days = monthGrid(2026, 11, new Date(2026, 11, 17));
    expect(days).toHaveLength(42);
    expect(days[0].date.getDate()).toBe(30);
    expect(days[0].inMonth).toBe(false);
    expect(days[1].date.getDate()).toBe(1);
    expect(days.filter((d) => d.today).map((d) => d.date.getDate())).toEqual([17]);
    expect(days.at(-1)?.date.getDate()).toBe(10);
  });

  it("starts on the 1st when the month starts on a Monday", () => {
    expect(monthGrid(2027, 2, new Date(2026, 11, 17))[0].date.getDate()).toBe(1);
  });

  it("shows the decade with a year either side", () => {
    expect(decade(2026)).toEqual([2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030]);
  });
});

describe("the lock screen (D33)", () => {
  it("writes the time and the date as the greeter does", () => {
    expect(lockParts(new Date(2026, 11, 17, 13, 45))).toEqual({ time: "13:45", date: "Thursday, 17 December 2026" });
  });
});
