import { describe, expect, it } from "vitest";
import { aboutDetails, FILLS } from "../../src/apps/Settings";
import { imageStyle, wallpaperUrl } from "../../src/desktop/WallpaperLayer";
import { WALLPAPER } from "../../src/desktop/store";
import release from "../../src/generated/release.json";

describe("Wallpaper (D34)", () => {
  it("offers Plasma 6.8's four positions, Scaled and cropped first", () => {
    expect(FILLS.map((f) => f.label)).toEqual(["Scaled and cropped", "Scaled", "Scaled, keep proportions", "Centered"]);
    expect(WALLPAPER.fill).toBe("crop");
  });

  it("draws each fill mode with the matching background size", () => {
    expect(imageStyle(WALLPAPER).backgroundSize).toBe("cover");
    expect(imageStyle({ ...WALLPAPER, fill: "stretch" }).backgroundSize).toBe("100% 100%");
    expect(imageStyle({ ...WALLPAPER, fill: "fit" }).backgroundColor).toBe("#ffffff");
    expect(imageStyle({ ...WALLPAPER, fill: "pad", blur: true }).backgroundColor).toBe("transparent");
    expect(imageStyle({ ...WALLPAPER, fill: "pad" }, 2).backgroundSize).toBe("1920px auto");
    expect(imageStyle({ ...WALLPAPER, type: "color" })).toEqual({ background: "#1d99f3" });
  });

  it("loads the smallest wallpaper that covers the screen", () => {
    expect(wallpaperUrl(1440)).toBe("/mykde/wallpaper-1920.jpg");
    expect(wallpaperUrl(2560)).toBe("/mykde/wallpaper-2560.jpg");
    expect(wallpaperUrl(2880)).toBe("/mykde/wallpaper-3840.jpg");
    expect(wallpaperUrl(7680)).toBe("/mykde/wallpaper-3840.jpg");
  });

  it("names the picture as my-kde's package does", () => {
    expect(release.wallpaper).toEqual({ name: "My KDE · Obsidian", author: "Dogus Peynirci" });
  });
});

describe("About this site (D35)", () => {
  it("lists the versions from the build and the licences", () => {
    const [software, licences] = aboutDetails();
    expect(software.rows[0]).toEqual(["my-kde Version", release.version]);
    expect(software.rows.every(([, v]) => /^\d+\.\d+\.\d+$/.test(v))).toBe(true);
    expect(licences.rows[0]).toEqual(["Site", "GPL-3.0-or-later"]);
  });
});
