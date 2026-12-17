import type { CSSProperties } from "react";
import { useDesktop, type Wallpaper } from "./store";

const IMAGE = 'url("/mykde/wallpaper.jpg")';

/** How Qt's Image fill modes draw the picture on the screen, as CSS background sizes (D34). */
export function imageStyle(w: Wallpaper): CSSProperties {
  if (w.type === "color") return { background: w.color };
  const size = { crop: "cover", stretch: "100% 100%", fit: "contain", pad: "auto" }[w.fill];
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
      <div className="wallpaper-image" style={imageStyle(w)} />
    </div>
  );
}
