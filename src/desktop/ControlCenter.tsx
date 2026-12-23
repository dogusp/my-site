import { useEffect, useRef, type CSSProperties } from "react";
import { Glyph, type GlyphName } from "./Glyph";
import { useDismiss } from "./Menu";
import { BRIGHTNESS, useDesktop } from "./store";

function Round({ icon, on }: { icon: GlyphName; on: boolean }) {
  return (
    <span className={"cc-round" + (on ? " on" : "")}>
      <Glyph name={icon} />
    </span>
  );
}

/** A slider step on an arrow key: 5 % of the range, as my-kde's NotchSlider; a drag stays fine. */
const NOTCH = (BRIGHTNESS.max - BRIGHTNESS.min) / 20;

/**
 * my-kde's Control Center (src/plasmoids/org.mykde.controlcenter; D50) with the tiles that work in a
 * browser: Do Not Disturb, Night Light, Dark and the brightness of the site's own screen.
 */
export function ControlCenter() {
  const box = useRef<HTMLElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const { setPopup, toggleDnd, toggleNightLight, toggleVariant, setBrightness } = useDesktop.getState();
  useDismiss(box, () => setPopup(null));
  useEffect(() => first.current?.focus(), []);
  const dnd = useDesktop((s) => s.dnd);
  const night = useDesktop((s) => s.nightLight);
  const dark = useDesktop((s) => s.variant === "dark");
  const brightness = useDesktop((s) => s.brightness);
  const filled = (brightness - BRIGHTNESS.min) / (BRIGHTNESS.max - BRIGHTNESS.min);

  return (
    <section ref={box} className="popup control-center" role="dialog" aria-label="Control Center">
      <button ref={first} type="button" role="switch" aria-checked={dnd} className="cc-tile cc-dnd" onClick={toggleDnd}>
        <Round icon="notifications-disabled" on={dnd} />
        <span>
          Do Not Disturb
          {dnd && <small>On</small>}
        </span>
      </button>
      <button type="button" role="switch" aria-checked={night} className="cc-tile cc-small" onClick={toggleNightLight}>
        <Round icon="night-light" on={night} />
        Night Light
      </button>
      <button type="button" role="switch" aria-checked={dark} className="cc-tile cc-small" onClick={toggleVariant}>
        <Round icon="my-kde-appearance" on={dark} />
        Dark
      </button>
      <div className="cc-tile cc-display">
        <h2>Display</h2>
        <label>
          <Glyph name="brightness-high" />
          <input
            type="range"
            className="slider"
            aria-label="Display brightness"
            aria-valuetext={`${Math.round(filled * 100)}%`}
            min={BRIGHTNESS.min}
            max={BRIGHTNESS.max}
            step={0.006}
            value={brightness}
            style={{ "--filled": filled } as CSSProperties}
            onChange={(e) => setBrightness(Number(e.target.value))}
            onKeyDown={(e) => {
              const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              if (!by) return;
              e.preventDefault();
              setBrightness(brightness + by * NOTCH);
            }}
          />
        </label>
      </div>
    </section>
  );
}

/** Night Light and the brightness, laid over the whole site: they take no clicks and hide nothing. */
export function ScreenLight() {
  const night = useDesktop((s) => s.nightLight);
  const brightness = useDesktop((s) => s.brightness);
  return (
    <>
      {night && <div className="screen-night" aria-hidden="true" />}
      {brightness < 1 && <div className="screen-dim" aria-hidden="true" style={{ opacity: 1 - brightness }} />}
    </>
  );
}
