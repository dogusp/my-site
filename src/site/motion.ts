/** What moves (D54). Nothing moves for a visitor who asked their system for less motion. */
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const SOFT = "cubic-bezier(.2,.9,.25,1)";

/** The pressed card (or chip) becomes the message: `el` flies from where the card stood to its own place. */
export function fly(el: HTMLElement, from: DOMRect) {
  if (still()) return;
  const to = el.getBoundingClientRect();
  if (!to.width) return;
  el.animate(
    [
      { transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${Math.min(1.5, from.width / to.width)})`, transformOrigin: "0 0", opacity: 1 },
      { transform: "none", transformOrigin: "0 0", opacity: 1 },
    ],
    { duration: 620, easing: "cubic-bezier(.3,1.25,.4,1)" },
  );
}

/** The thread glides up by what was added under it, instead of jumping. */
export function glide(el: HTMLElement, by: number) {
  if (still() || by <= 0) return;
  el.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: 520, easing: SOFT });
}

export interface Spot {
  x: number;
  y: number;
}

/**
 * The ball's way over the steps, as offsets from where it comes to rest: it touches every step between,
 * flattens as it lands and stretches in the air. On the first visit it drops in from above.
 */
export function hops(spots: Spot[], from: number, to: number, drop: boolean): Keyframe[] {
  const rest = spots[to];
  const at = (x: number, y: number, sx = 1, sy = 1) => `translate(${x - rest.x}px,${y - rest.y}px) scale(${sx},${sy})`;
  const start = spots[from];
  const frames: Keyframe[] = drop
    ? [
        { transform: at(start.x, start.y - 260), easing: "cubic-bezier(.5,0,.9,.5)" },
        { transform: at(start.x, start.y, 1.25, 0.75), easing: "ease-out" },
      ]
    : [{ transform: at(start.x, start.y), easing: "cubic-bezier(.1,.6,.4,1)" }];
  const dir = Math.sign(to - from);
  for (let i = from; i !== to; i += dir) {
    const a = spots[i];
    const b = spots[i + dir];
    frames.push(
      { transform: at((a.x + b.x) / 2, Math.min(a.y, b.y) - 34, 0.94, 1.08), easing: "cubic-bezier(.6,0,.9,.4)" },
      { transform: at(b.x, b.y, 1.22, 0.78), easing: "cubic-bezier(.1,.6,.4,1)" },
    );
  }
  frames.push({ transform: at(rest.x, rest.y) });
  return frames;
}

export function hop(ball: HTMLElement, spots: Spot[], from: number, to: number, drop: boolean) {
  if (still()) return;
  for (const a of ball.getAnimations()) a.cancel();
  ball.animate(hops(spots, from, to, drop), {
    duration: 260 + Math.abs(to - from) * 270 + (drop ? 320 : 0),
    delay: drop ? 350 : 0,
    fill: "backwards",
  });
}

/** A project's windows turn towards the pointer; null puts them back. */
export function lean(el: HTMLElement, at: { clientX: number; clientY: number } | null) {
  if (still()) return;
  el.style.setProperty("--lean-x", at ? `${(at.clientX / innerWidth - 0.5) * 9}deg` : "0deg");
  el.style.setProperty("--lean-y", at ? `${(0.5 - at.clientY / innerHeight) * 6}deg` : "0deg");
}
