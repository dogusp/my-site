import { describe, expect, it } from "vitest";
import { accents, colours, version } from "../../src/theme/mykde";

describe("my-kde palette", () => {
  it("is the pinned release", () => {
    expect(version).toBe("2.4.5");
  });

  it("gives each variant its own ground", () => {
    expect(colours("dark").bg0).toBe("#0d0f12");
    expect(colours("light").bg0).toBe("#d8dce3");
  });

  it("keeps every colour name in both variants", () => {
    expect(Object.keys(colours("light")).sort()).toEqual(Object.keys(colours("dark")).sort());
  });

  it("lists Ubuntu's ten accents, blue by default", () => {
    expect(accents.names).toHaveLength(10);
    expect(accents.default).toBe("blue");
    expect(accents.label("prussiangreen")).toBe("Prussian Green");
  });
});
