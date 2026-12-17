import { describe, expect, it } from "vitest";
import { embeddable, hostOf, HOME_PAGE, useFirefox } from "../../src/apps/firefoxStore";
import { normalizeUrl, tabTitle } from "../../src/apps/Firefox";
import { opening } from "../../src/desktop/store";
import { inFirefox } from "../../src/apps/links";
import { EXPERIENCE, LINKS } from "../../src/content/profile";

const ORIGIN = "http://localhost:4322";

describe("Firefox (D42)", () => {
  it("shows this site's own pages where the desktop is served, and nothing else", () => {
    expect(embeddable("https://doguspeynirci.com/", ORIGIN)).toBe(ORIGIN + "/");
    expect(embeddable("https://www.doguspeynirci.com/cv/#top", ORIGIN)).toBe(ORIGIN + "/cv/#top");
    expect(embeddable(ORIGIN + "/cv/", ORIGIN)).toBe(ORIGIN + "/cv/");
    expect(embeddable(LINKS.linkedin, ORIGIN)).toBeNull();
    expect(embeddable("https://github.com/dogusp", ORIGIN)).toBeNull();
    expect(embeddable("not a url", ORIGIN)).toBeNull();
  });
  it("names the page in the tab as Firefox does", () => {
    expect(tabTitle(LINKS.linkedin, null, ORIGIN)).toBe("Problem loading page");
    expect(tabTitle(HOME_PAGE, "Dogus Peynirci", ORIGIN)).toBe("Dogus Peynirci");
    expect(tabTitle(HOME_PAGE, null, ORIGIN)).toBe("doguspeynirci.com");
    expect(hostOf(LINKS.linkedin)).toBe("www.linkedin.com");
  });
  it("keeps the links it can show and sends the rest to a new tab (D43)", () => {
    expect(inFirefox("https://doguspeynirci.com/cv/")).toBe(true);
    expect(inFirefox(LINKS.github)).toBe(true);
    expect(inFirefox(LINKS.linkedin)).toBe(false);
  });
  it("reads a typed address", () => {
    expect(normalizeUrl(" github.com/dogusp ")).toBe("https://github.com/dogusp");
    expect(normalizeUrl("http://example.org")).toBe("http://example.org");
    expect(normalizeUrl("hello")).toBeNull();
    expect(normalizeUrl("")).toBeNull();
  });
  it("keeps the history behind and ahead", () => {
    const f = useFirefox.getState;
    f().go("https://github.com/dogusp");
    f().go(LINKS.linkedin);
    f().goBack();
    expect(f().url).toBe("https://github.com/dogusp");
    expect(f().ahead).toEqual([LINKS.linkedin]);
    f().goForward();
    expect(f().url).toBe(LINKS.linkedin);
    const loads = f().loads;
    f().go(LINKS.linkedin);
    expect(f().loads).toBe(loads + 1);
    expect(f().back).toEqual([HOME_PAGE, "https://github.com/dogusp"]);
  });
});

describe("the owner (D39 to D41)", () => {
  it("puts Welcome Center in front on a first visit only", () => {
    const first = opening({ w: 1440, h: 900 }, true);
    expect(first.active).toBe("welcome");
    expect(first.windows.at(-1)!.app).toBe("welcome");
    expect(opening({ w: 1440, h: 900 }).windows.map((w) => w.app)).not.toContain("welcome");
    const later = opening({ w: 1440, h: 900 });
    expect(later.active).toBe("settings");
  });
  it("lists the experience newest first, from 2009", () => {
    expect(EXPERIENCE[0].company).toBe("EasyContact AI");
    expect(EXPERIENCE.at(-1)!.when).toMatch(/^Jan 2009/);
  });
});
