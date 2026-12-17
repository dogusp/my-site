import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cssVars, theme } from "../theme/mykde";
import { Glyph } from "./Glyph";
import { useDesktop } from "./store";

/** The lock screen's clock and date, as Plasma's greeter writes them: "13:45", "Thursday, 17 December 2026". */
export function lockParts(d: Date): { time: string; date: string } {
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  const date = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    .format(d)
    .replace(/^(\w+) /, "$1, ");
  return { time, date };
}

/**
 * The lock screen (D33): Plasma's own greeter, which my-kde leaves as it is, in the Complementary colours
 * (light on dark in both variants). At rest the time and the date; a click or a key brings the prompt.
 * The site has no account, so any password unlocks.
 */
export function Lock() {
  const accent = useDesktop((s) => s.accent);
  const unlock = useDesktop((s) => s.unlock);
  const sleep = useDesktop((s) => s.sleep);
  const [prompt, setPrompt] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => (prompt ? field.current : root.current)?.focus(), [prompt]);

  const { time, date } = lockParts(now);
  const wake = () => setPrompt(true);

  return (
    <div
      ref={root}
      className={"lock" + (prompt ? " prompt" : "")}
      role="dialog"
      aria-modal="true"
      aria-label="Locked"
      tabIndex={-1}
      style={cssVars(theme("dark", accent)) as CSSProperties}
      onPointerDown={prompt ? undefined : wake}
      onKeyDown={(e) => {
        if (!prompt) {
          if (e.key !== "Tab") wake();
        } else if (e.key === "Escape") {
          setPrompt(false);
        }
      }}
    >
      <div className="lock-wall" aria-hidden="true" />
      <div className="lock-clock">
        <div className="lock-time">{time}</div>
        <div className="lock-date">{date}</div>
      </div>
      {!prompt && <p className="visually-hidden">Press a key or click to unlock.</p>}
      {prompt && (
        <div className="lock-prompt">
          <span className="lock-avatar" aria-hidden="true">
            D
          </span>
          <span className="lock-name">Dogus Peynirci</span>
          <form
            className="lock-form"
            onSubmit={(e) => {
              e.preventDefault();
              unlock();
            }}
          >
            <input ref={field} type="password" aria-label="Password" placeholder="Password" autoComplete="off" />
            <button type="submit" className="icon-button small lock-go" aria-label="Unlock">
              <Glyph name="go-next" />
            </button>
          </form>
          <button type="button" className="lock-action" onClick={sleep}>
            <Glyph name="system-suspend" size={44} />
            Sleep
          </button>
        </div>
      )}
    </div>
  );
}
