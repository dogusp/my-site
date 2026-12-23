import { beforeEach, describe, expect, it } from "vitest";
import { BRIGHTNESS, clampRect, opening, recentFirst, useDesktop, workArea } from "../../src/desktop/store";

const s = useDesktop.getState;

beforeEach(() => {
  s().setViewport({ w: 1440, h: 900 });
  s().shutDown();
});

describe("the desktop as it opens", () => {
  it("is the approved board: Settings in front, my-kde and Konsole behind", () => {
    expect(s().windows.map((w) => w.app)).toEqual(["konsole", "mykde", "settings"]);
    expect(s().active).toBe("settings");
    expect(s().variant).toBe("dark");
    expect(s().accent).toBe("blue");
    expect(s().tasks).toEqual(["konsole", "mykde", "settings"]);
  });

  it("frees the area between the bar and the task bar", () => {
    expect(workArea(s().viewport)).toEqual({ x: 0, y: 36, w: 1440, h: 828 });
  });

  it("opens every window whole between the two bars, down to the smallest screen the desktop starts on", () => {
    for (const viewport of [{ w: 1024, h: 600 }, { w: 1280, h: 720 }, { w: 1366, h: 650 }, { w: 1440, h: 900 }, { w: 2560, h: 1300 }]) {
      const area = workArea(viewport);
      for (const { rect } of opening(viewport, true).windows) {
        expect(rect.x).toBeGreaterThanOrEqual(area.x);
        expect(rect.y).toBeGreaterThanOrEqual(area.y);
        expect(rect.x + rect.w).toBeLessThanOrEqual(area.x + area.w);
        expect(rect.y + rect.h).toBeLessThanOrEqual(area.y + area.h);
      }
    }
  });
});

describe("windows", () => {
  it("opens an app on top and focuses it; a second open only raises it", () => {
    s().open("dolphin");
    expect(s().windows.at(-1)?.app).toBe("dolphin");
    expect(s().active).toBe("dolphin");
    s().open("settings");
    s().open("dolphin");
    expect(s().windows.filter((w) => w.app === "dolphin")).toHaveLength(1);
  });

  it("gives the focus to the next window when one is minimized or closed", () => {
    s().minimize("settings");
    expect(s().active).toBe("mykde");
    expect(s().windows[0].app).toBe("settings");
    s().close("mykde");
    expect(s().active).toBe("konsole");
  });

  it("minimizes the window in use from the task bar and brings it back", () => {
    s().taskClick("settings");
    expect(s().windows.find((w) => w.app === "settings")?.minimized).toBe(true);
    s().taskClick("settings");
    expect(s().active).toBe("settings");
    expect(s().windows.find((w) => w.app === "settings")?.minimized).toBe(false);
  });

  it("keeps the task bar in the order the apps were opened", () => {
    s().open("dolphin");
    s().focus("konsole");
    s().minimize("mykde");
    expect(s().tasks).toEqual(["konsole", "mykde", "settings", "dolphin"]);
    s().close("mykde");
    s().open("mykde");
    expect(s().tasks).toEqual(["konsole", "settings", "dolphin", "mykde"]);
  });

  it("goes to another desktop's window from the task bar", () => {
    s().setDesktop(1);
    s().taskClick("konsole");
    expect(s().desktop).toBe(0);
    expect(s().active).toBe("konsole");
  });

  it("maximizes and keeps the size to restore", () => {
    const before = s().windows.find((w) => w.app === "settings")!.rect;
    s().toggleMaximize("settings");
    expect(s().windows.find((w) => w.app === "settings")?.maximized).toBe(true);
    s().toggleMaximize("settings");
    expect(s().windows.find((w) => w.app === "settings")?.rect).toEqual(before);
  });

  it("keeps a title bar on the screen", () => {
    const area = workArea(s().viewport);
    const r = clampRect({ x: 5000, y: -300, w: 800, h: 560 }, area);
    expect(r.y).toBe(36);
    expect(r.x).toBe(area.x + area.w - 80);
  });
});

describe("desktops", () => {
  it("shows each desktop's own windows", () => {
    s().setDesktop(1);
    expect(s().active).toBeNull();
    s().open("kate");
    expect(s().windows.find((w) => w.app === "kate")?.desktop).toBe(1);
    s().setDesktop(0);
    expect(s().active).toBe("settings");
    // opening an app that lives on the other desktop goes there
    s().open("kate");
    expect(s().desktop).toBe(1);
  });
});

describe("the switcher", () => {
  it("chooses the window after the active one, steps, and commits", () => {
    expect(recentFirst(s())).toEqual(["settings", "mykde", "konsole"]);
    s().switcherStep(1);
    expect(s().switcher).toEqual({ list: ["settings", "mykde", "konsole"], index: 1 });
    s().switcherStep(1);
    s().switcherCommit();
    expect(s().active).toBe("konsole");
    expect(s().switcher).toBeNull();
  });

  it("goes back with Shift and cancels without a change", () => {
    s().switcherStep(-1);
    expect(s().switcher?.index).toBe(2);
    s().switcherCancel();
    expect(s().active).toBe("settings");
  });
});

describe("the system menu (D23, D48)", () => {
  it("locks, sleeps and wakes", () => {
    s().lock();
    expect(s().screen).toBe("locked");
    s().unlock();
    s().sleep();
    expect(s().screen).toBe("asleep");
    s().wake();
    expect(s().screen).toBe("on");
  });

  it("wakes back to the lock screen when it slept from there", () => {
    s().lock();
    s().sleep();
    s().wake();
    expect(s().screen).toBe("locked");
    s().unlock();
    expect(s().screen).toBe("on");
  });

  it("logs out to a fresh desktop behind the lock screen", () => {
    s().open("kate");
    s().logOut();
    expect(s().screen).toBe("locked");
    expect(s().windows.map((w) => w.app)).toEqual(["konsole", "mykde", "settings"]);
  });

  it("opens one thing over the windows at a time", () => {
    s().setPopup("calendar");
    s().setPopup("control");
    expect(s().popup).toBe("control");
    s().setMenu("File");
    expect(s().popup).toBe(null);
    s().setOverview(true);
    expect(s().menu).toBe(null);
    s().setPopup("system");
    expect(s().overview).toBe(false);
    s().setForceQuit(true);
    expect(s().popup).toBe(null);
    s().setPopup("notifications");
    s().lock();
    expect(s().popup).toBe(null);
  });

  it("opening an app leaves Overview", () => {
    s().setOverview(true);
    s().open("okular");
    expect(s().overview).toBe(false);
    expect(s().active).toBe("okular");
  });

  it("shuts down to the desktop as it opened", () => {
    s().open("kate");
    s().setTheme({ variant: "light", accent: "red" });
    s().toggleNightLight();
    s().setBrightness(0.5);
    s().shutDown();
    const fresh = opening({ w: 1440, h: 900 });
    expect(s().windows).toEqual(fresh.windows);
    expect(s().variant).toBe("dark");
    expect(s().nightLight).toBe(false);
    expect(s().brightness).toBe(1);
  });
});

describe("the Control Center (D50)", () => {
  it("never dims the screen past reading", () => {
    s().setBrightness(0);
    expect(s().brightness).toBe(BRIGHTNESS.min);
    s().setBrightness(9);
    expect(s().brightness).toBe(BRIGHTNESS.max);
  });
});
