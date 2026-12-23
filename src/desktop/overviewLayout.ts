import type { Rect } from "./store";

/** The room a window keeps round it in Overview: half the icon and its title hang below it. */
const GAP = { x: 40, top: 16, bottom: 48 };

/**
 * Where Overview puts the windows, as KWin does: side by side in rows, none over another, all at one
 * scale, the largest that fits, and never larger than they are.
 */
export function arrange(windows: { w: number; h: number }[], area: Rect): (Rect & { scale: number })[] {
  if (!windows.length) return [];
  let best = { scale: 0, rows: [] as number[][] };
  for (let n = 1; n <= windows.length; n++) {
    const per = Math.ceil(windows.length / n);
    const rows = Array.from({ length: n }, (_, r) => windows.map((_, i) => i).slice(r * per, r * per + per)).filter((r) => r.length);
    const wide = Math.min(...rows.map((r) => (area.w - GAP.x * (r.length + 1)) / r.reduce((a, i) => a + windows[i].w, 0)));
    const tall = (area.h - (GAP.top + GAP.bottom) * rows.length) / rows.reduce((a, r) => a + Math.max(...r.map((i) => windows[i].h)), 0);
    const scale = Math.min(1, wide, tall);
    if (scale > best.scale) best = { scale, rows };
  }
  const { scale, rows } = best;
  const heights = rows.map((r) => Math.max(...r.map((i) => windows[i].h)) * scale + GAP.top + GAP.bottom);
  const spare = (area.h - heights.reduce((a, b) => a + b, 0)) / rows.length;
  const out: (Rect & { scale: number })[] = [];
  let y = area.y;
  rows.forEach((row, r) => {
    const band = heights[r] + spare;
    const used = row.reduce((a, i) => a + windows[i].w * scale, 0);
    const gap = (area.w - used) / (row.length + 1);
    let x = area.x + gap;
    for (const i of row) {
      const w = windows[i].w * scale;
      const h = windows[i].h * scale;
      out[i] = { x, y: y + GAP.top + (band - GAP.top - GAP.bottom - h) / 2, w, h, scale };
      x += w + gap;
    }
    y += band;
  });
  return out;
}
