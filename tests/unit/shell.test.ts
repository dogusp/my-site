import { beforeEach, describe, expect, it } from "vitest";
import { actionPaths, appMenu, menuTitles } from "../../src/apps/appMenus";
import { parentOf, TRASH, useDolphin } from "../../src/apps/dolphinStore";
import { useKate } from "../../src/apps/kateStore";
import { useOkular } from "../../src/apps/okularStore";
import { APPS, RECENT_APPS, searchApps, type AppId } from "../../src/desktop/apps";
import { arrange } from "../../src/desktop/overviewLayout";
import { useDesktop } from "../../src/desktop/store";

const item = (app: AppId, title: string, text: string) => {
  const found = appMenu(app, title).find((i) => i !== "-" && i.text === text);
  if (!found || found === "-") throw new Error(`no ${title}/${text} in ${app}`);
  return found;
};

beforeEach(() => {
  useDesktop.getState().setViewport({ w: 1440, h: 900 });
  useDesktop.getState().shutDown();
});

describe("the active app's menus (D51)", () => {
  it("has the four apps' own menus, and none for an app without a menu bar", () => {
    expect(menuTitles("dolphin")).toEqual(["File", "Edit", "View", "Go", "Tools", "Settings", "Help"]);
    expect(menuTitles("kate")).toContain("LSP Client");
    expect(menuTitles("settings")).toEqual([]);
  });

  it("gives every action an item that the real menu has", () => {
    for (const [app, path] of actionPaths()) {
      const at = path.indexOf("/");
      expect(() => item(app, path.slice(0, at), path.slice(at + 1)), `${app}: ${path}`).not.toThrow();
    }
  });

  it("leaves what the site cannot do without an action", () => {
    expect(item("dolphin", "File", "New Window").run).toBeUndefined();
    expect(item("dolphin", "Go", "Back").run).toBeUndefined();
  });

  it("acts on the app: hidden files, a new document, the zoom, the PDF", () => {
    const hidden = item("dolphin", "View", "Show Hidden Files");
    expect(hidden.toggle).toBe(true);
    hidden.run!();
    expect(useDolphin.getState().hidden).toBe(false);
    expect(item("dolphin", "View", "Show Hidden Files").toggle).toBe(false);

    item("kate", "File", "New").run!();
    expect(useKate.getState().docs).toHaveLength(2);
    item("kate", "Go", "Next Tab").run!();
    expect(useKate.getState().active).toBe(0);
    item("kate", "File", "Close All").run!();
    expect(useKate.getState().docs.map((d) => d.name)).toEqual(["Untitled"]);

    expect(item("okular", "View", "Fit Width").toggle).toBe(true);
    item("okular", "View", "Zoom to 100%").run!();
    item("okular", "View", "Zoom In").run!();
    expect(useOkular.getState().zoom).toBe(1.25);
    expect(item("okular", "File", "Save As…").href).toBe("/Dogus-Peynirci-CV.pdf");

    useDesktop.getState().open("kate");
    item("kate", "File", "Quit").run!();
    expect(useDesktop.getState().windows.some((w) => w.app === "kate")).toBe(false);
  });
});

describe("finding an app (D49)", () => {
  it("lists every app under Recent Items", () => {
    expect([...RECENT_APPS].sort()).toEqual(Object.keys(APPS).sort());
  });

  it("searches names and generic names", () => {
    expect(searchApps("kat")).toEqual(["kate"]);
    expect(searchApps("TERMINAL")).toEqual(["konsole"]);
    expect(searchApps("  ")).toEqual([]);
    expect(searchApps("zzz")).toEqual([]);
  });
});

describe("Overview's windows (D49)", () => {
  const area = { x: 0, y: 0, w: 1200, h: 750 };
  const sizes = [{ w: 720, h: 266 }, { w: 492, h: 520 }, { w: 800, h: 560 }, { w: 1240, h: 760 }, { w: 1440, h: 828 }, { w: 670, h: 635 }, { w: 1120, h: 836 }, { w: 1120, h: 760 }];

  it("stand side by side inside the panel, none over another, for any number of them", () => {
    for (let n = 1; n <= sizes.length; n++) {
      const boxes = arrange(sizes.slice(0, n), area);
      expect(boxes).toHaveLength(n);
      boxes.forEach((a, i) => {
        expect(a.scale).toBeGreaterThan(0);
        expect(a.scale).toBeLessThanOrEqual(1);
        expect(a.x).toBeGreaterThanOrEqual(0);
        expect(a.y).toBeGreaterThanOrEqual(0);
        expect(a.x + a.w).toBeLessThanOrEqual(area.w);
        expect(a.y + a.h).toBeLessThanOrEqual(area.h);
        for (const b of boxes.slice(i + 1))
          expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
      });
    }
  });

  it("is empty without windows and never enlarges one", () => {
    expect(arrange([], area)).toEqual([]);
    expect(arrange([{ w: 300, h: 200 }], area)[0].scale).toBe(1);
  });
});

it("knows the folder above (Dolphin's Up)", () => {
  expect(parentOf("/home/dogus")).toBe("/home");
  expect(parentOf("/home")).toBe("/");
  expect(parentOf("/")).toBeNull();
  expect(parentOf(TRASH)).toBeNull();
});
