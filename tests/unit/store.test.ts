import { beforeEach, describe, expect, it } from "vitest";
import { clampRect, opening, recentFirst, useDesktop, workArea } from "../../src/desktop/store";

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
    expect(s().dock).toBe(true);
  });

  it("frees the area right of the dock and under the bar", () => {
    expect(workArea(s())).toEqual({ x: 52, y: 36, w: 1388, h: 864 });
    expect(workArea({ ...s(), dock: false })).toEqual({ x: 0, y: 36, w: 1440, h: 864 });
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

  it("minimizes the active app from the dock and brings it back", () => {
    s().dockClick("settings");
    expect(s().windows.find((w) => w.app === "settings")?.minimized).toBe(true);
    s().dockClick("settings");
    expect(s().active).toBe("settings");
    expect(s().windows.find((w) => w.app === "settings")?.minimized).toBe(false);
  });

  it("maximizes and keeps the size to restore", () => {
    const before = s().windows.find((w) => w.app === "settings")!.rect;
    s().toggleMaximize("settings");
    expect(s().windows.find((w) => w.app === "settings")?.maximized).toBe(true);
    s().toggleMaximize("settings");
    expect(s().windows.find((w) => w.app === "settings")?.rect).toEqual(before);
  });

  it("keeps a title bar on the screen", () => {
    const area = workArea(s());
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

describe("the launcher's foot (D23)", () => {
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

  it("one bar popup at a time, and the launcher closes them (D32)", () => {
    s().setPopup("calendar");
    s().setPopup("tray");
    expect(s().popup).toBe("tray");
    s().setLauncher(true);
    expect(s().popup).toBe(null);
    s().setPopup("notifications");
    expect(s().launcher).toBe(false);
    s().lock();
    expect(s().popup).toBe(null);
    s().unlock();
  });

  it("shuts down to the desktop as it opened", () => {
    s().open("kate");
    s().setTheme({ variant: "light", accent: "red", dock: false });
    s().shutDown();
    const fresh = opening({ w: 1440, h: 900 });
    expect(s().windows).toEqual(fresh.windows);
    expect(s().variant).toBe("dark");
    expect(s().dock).toBe(true);
  });
});
