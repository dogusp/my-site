import { expect, it } from "vitest";
import { releaseDate } from "../../src/apps/MyKde";

it("writes the release date as the board does", () => {
  expect(releaseDate("2026-12-17")).toBe("17 Dec 2026");
});
