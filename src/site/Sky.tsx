import { useEffect, useRef } from "react";
import { still } from "./motion";
import type { View } from "./views";

type Rgb = [number, number, number];
/** Four soft lights for each page. A page's own four never mix into grey. */
const LIGHTS: Record<View, Rgb[]> = {
  ask: [[125, 205, 255], [135, 240, 215], [255, 238, 130], [165, 225, 255]],
  climb: [[175, 224, 255], [255, 242, 170], [200, 236, 255], [205, 245, 235]],
  build: [[135, 240, 190], [140, 225, 255], [225, 247, 135], [150, 240, 225]],
};
const W = 240;
const H = 150;

/**
 * The moving colours behind every page: the lights drift, lean towards the pointer and hurry while an
 * answer is on its way. A small canvas the browser stretches, so it costs little. A page change goes
 * through white, because two pages' colours together would turn grey.
 */
export function Sky({ view, busy }: { view: View; busy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const now = useRef({ view, busy });
  now.current = { view, busy };
  const redraw = useRef<() => void>(undefined);

  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = [0.5, 0.4];
    const lean = [...mouse];
    let lit = now.current.view;
    let glow = still() ? 1 : 0;
    let hurry = 0;
    let t = 0;
    let last: number | undefined;
    let raf = 0;

    const draw = () => {
      g.fillStyle = "#eef7ff";
      g.fillRect(0, 0, W, H);
      LIGHTS[lit].forEach((rgb, i) => {
        const a = t * (0.55 + i * 0.13) + i * 1.7;
        const x = W * (0.5 + 0.42 * Math.cos(a) + (lean[0] - 0.5) * (0.12 + i * 0.07));
        const y = H * (0.5 + 0.46 * Math.sin(a * 0.83 + i) + (lean[1] - 0.5) * (0.12 + i * 0.07));
        const q = g.createRadialGradient(x, y, 0, x, y, 115 + 15 * Math.sin(a * 1.4));
        q.addColorStop(0, `rgba(${rgb},${0.95 * glow})`);
        q.addColorStop(0.5, `rgba(${rgb},${0.5 * glow})`);
        q.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = q;
        g.fillRect(0, 0, W, H);
      });
    };
    const frame = (at: number) => {
      const dt = Math.min(50, at - (last ?? at));
      last = at;
      hurry += ((now.current.busy ? 1 : 0) - hurry) * (1 - Math.exp(-dt / 400));
      t += (dt / 1000) * (0.35 + hurry * 2.2);
      if (lit !== now.current.view) {
        glow -= dt / 260;
        if (glow <= 0) {
          glow = 0;
          lit = now.current.view;
        }
      } else glow = Math.min(1, glow + dt / 700);
      lean.forEach((v, i) => (lean[i] = v + (mouse[i] - v) * (1 - Math.exp(-dt / 400))));
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      last = undefined;
      if (calm.matches) {
        lit = now.current.view;
        glow = 1;
        draw();
      } else raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      mouse[0] = e.clientX / innerWidth;
      mouse[1] = e.clientY / innerHeight;
    };
    redraw.current = () => {
      if (calm.matches) start();
    };
    start();
    calm.addEventListener("change", start);
    addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      calm.removeEventListener("change", start);
      removeEventListener("pointermove", move);
    };
  }, []);

  useEffect(() => {
    redraw.current?.();
  }, [view]);
  return <canvas ref={ref} className="sky" width={W} height={H} aria-hidden="true" />;
}
