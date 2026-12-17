import type { CSSProperties } from "react";
import { useDesktop, type Wallpaper } from "./store";

/** The widths the build writes the wallpaper at (scripts/compress.py, D37). */
export const WALLPAPER_WIDTHS = [1920, 2560, 3840] as const;

/** The wallpaper for a screen this many device pixels wide: the smallest that still covers it. */
export function wallpaperUrl(devicePixels: number): string {
  const w = WALLPAPER_WIDTHS.find((x) => x >= devicePixels) ?? WALLPAPER_WIDTHS.at(-1);
  return `/mykde/wallpaper-${w}.jpg`;
}

/** The visitor's screen in device pixels, measured once: the wallpaper does not change with the window. */
export const screenUrl = (): string =>
  wallpaperUrl(Math.max(window.screen.width, window.innerWidth) * (window.devicePixelRatio || 1));

const IMAGE = "var(--wallpaper)";

/** How Qt's Image fill modes draw the picture on the screen, as CSS background sizes (D34). */
export function imageStyle(w: Wallpaper, dpr = 1): CSSProperties {
  if (w.type === "color") return { background: w.color };
  // Centered draws the picture at its own pixels: my-kde's is 3840 wide, whichever size was loaded
  const pad = `${WALLPAPER_WIDTHS.at(-1)! / dpr}px auto`;
  const size = { crop: "cover", stretch: "100% 100%", fit: "contain", pad }[w.fill];
  return {
    backgroundImage: IMAGE,
    backgroundSize: size,
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    // around a picture that does not fill the screen: the solid colour, or (below) the blurred copy
    backgroundColor: w.fill === "fit" || w.fill === "pad" ? (w.blur ? "transparent" : w.back) : "#0a0b0d",
  };
}

/** The desktop's wallpaper, under everything else. */
export function WallpaperLayer() {
  const w = useDesktop((s) => s.wallpaper);
  const blurred = w.type === "image" && (w.fill === "fit" || w.fill === "pad") && w.blur;
  return (
    <div className="wallpaper" aria-hidden="true">
      {blurred && <div className="wallpaper-blur" />}
      <div className="wallpaper-image" style={imageStyle(w, window.devicePixelRatio || 1)} />
    </div>
  );
}
