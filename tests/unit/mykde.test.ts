import { describe, expect, it } from "vitest";
import { accents, alpha, cssVars, defaultAccent, theme, version } from "../../src/theme/mykde";

describe("my-kde's themes, from its own build", () => {
  it("is the pinned release", () => {
    expect(version).toBe("2.9.0");
  });

  it("has macOS's eight accents, blue by default", () => {
    expect(accents).toHaveLength(8);
    expect(defaultAccent).toBe("blue");
  });

  it("gives every accent in dark and light, with the same colour names", () => {
    const keys = Object.keys(theme("dark", "blue").colors).sort();
    for (const a of accents)
      for (const v of ["dark", "light"] as const) {
        expect(Object.keys(theme(v, a).colors).sort()).toEqual(keys);
        expect(theme(v, a).accent).toBe(a);
      }
  });

  it("keeps the palette's grounds and the derived accent", () => {
    expect(theme("dark", "blue").colors.bg0).toBe("#282828");
    expect(theme("light", "blue").colors.bg0).toBe("#e3e3e3");
    expect(theme("dark", "blue").colors.accent).toBe("#2ea5ff");
  });

  it("names themes as System Settings does", () => {
    expect(theme("light", "graphite").name).toBe("My KDE Light Graphite");
    expect(theme("dark", "blue").name).toBe("My KDE Dark Blue");
  });

  it("falls back to the default accent", () => {
    expect(theme("dark", "nope").accent).toBe("blue");
  });

  it("writes CSS colours and the panel's opacity", () => {
    expect(alpha("#0d0f12", 0.78)).toBe("rgba(13, 15, 18, 0.78)");
    const v = cssVars(theme("dark", "blue"));
    expect(v["--panel"]).toBe("rgba(40, 40, 40, 0.6)");
    expect(v["--border-strong"]).toBe("#656565");
    expect(v["--title-button"]).toBe("rgba(224, 224, 224, 0.09)");
    expect(v["--ansi-15"]).toBeDefined();
  });
});
