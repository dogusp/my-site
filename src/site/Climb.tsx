import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { match } from "../content/answers";
import me from "../assets/me.webp";
import { duration, EXTRAS, STEPS } from "../content/cv";
import { CV_PDF, NAME, ROLE } from "../content/profile";
import { hop, type Spot } from "./motion";

interface Props {
  step: number;
  setStep: (i: number) => void;
  ask: (q: string, el?: Element | null) => void;
  builtAt: string;
}

/** Education, languages and certificates: beside the job, and on a phone under it. */
const Extras = () => (
  <dl className="extras">
    {EXTRAS.map((x) => (
      <div key={x.name}>
        <dt>{x.name}</dt>
        {x.lines.map((l) => (
          <dd key={l}>{l}</dd>
        ))}
      </div>
    ))}
  </dl>
);

/** Where the ball stands on each step. */
const spotsIn = (stairs: HTMLElement): Spot[] =>
  [...stairs.querySelectorAll<HTMLElement>(".step")].map((el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop }));

/** The CV as steps, from the first job to today; a ball climbs them to the one that is open. */
export function Climb({ step, setStep, ask, builtAt }: Props) {
  const s = STEPS[step];
  const d = s.detail;
  const stairs = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const was = useRef<number | null>(null);
  const held = useRef(false);
  // the time in today's job is counted from the visitor's own day once the page runs
  const [now, setNow] = useState(() => new Date(builtAt));
  useEffect(() => setNow(new Date()), []);

  /** The way the ball came: one arc from each step to the next, measured again when the page changes size. */
  const [arcs, setArcs] = useState<string[]>([]);
  useEffect(() => {
    const seen = new ResizeObserver(() => {
      const s = spotsIn(stairs.current!);
      setArcs(s.slice(1).map((b, i) => `M${s[i].x} ${s[i].y - 8}Q${(s[i].x + b.x) / 2} ${b.y - 52} ${b.x} ${b.y - 8}`));
    });
    seen.observe(stairs.current!);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const spots = spotsIn(stairs.current!);
    const before = was.current;
    was.current = step;
    if (before !== step) hop(ball.current!, spots, before ?? 0, step, before === null);
  }, [step]);

  const keys = (e: KeyboardEvent) => {
    const to = { ArrowLeft: step - 1, ArrowRight: step + 1, Home: 0, End: STEPS.length - 1 }[e.key];
    if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const i = Math.max(0, Math.min(STEPS.length - 1, to));
    setStep(i);
    stairs.current!.querySelectorAll<HTMLElement>(".step")[i].focus({ preventScroll: true });
  };
  const drag = (e: PointerEvent) => {
    if (!held.current) return;
    const b = stairs.current!.getBoundingClientRect();
    const i = Math.max(0, Math.min(STEPS.length - 1, Math.floor(((e.clientX - b.left) / b.width) * STEPS.length)));
    if (i !== step) setStep(i);
  };
  const drop = () => {
    held.current = false;
  };

  const when = `${s.from} to ${s.to ?? "now"}`;
  const about = `What did you do at ${s.company}?`;
  return (
    <div className="climb">
      <section className="who" aria-label="About">
        <img className="photo" src={me.src} alt={NAME} width={480} height={480} />
        <div className="who-name">
          <h1>{NAME}</h1>
          <p>{ROLE}</p>
        </div>
        <p className="who-about">I lead a team of 10 and build an AI-native call center. In IT since 2009, most of it in infrastructure, from system administration to DevSecOps.</p>
        <a className="button" href={CV_PDF} download>
          Download CV
        </a>
        <Extras />
      </section>

      <section className="role live" key={step} aria-label={`${s.title}, ${s.company}`}>
        <div>
          <p className="role-company">{s.company}</p>
          <h2>{s.title}</h2>
          <p className="role-when">{[when, duration(s.from, s.to, now), s.place].filter(Boolean).join(", ")}</p>
        </div>
        <div className="role-body">
          {d && (
            <div className="did">
              <h3>What I did</h3>
              <ul className="lines">
                {d.did.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="tools">
            {d && (
              <>
                <h3>Tools</h3>
                <ul>
                  {d.tools.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </>
            )}
            <button type="button" className="text-button" onClick={(e) => ask(match(about)?.q ?? about, e.currentTarget)}>
              Ask me about this job
            </button>
          </div>
        </div>
        <Extras />
      </section>

      <div className="stairs live" ref={stairs} role="group" aria-label="Career, from the first job to today" onKeyDown={keys}>
        {STEPS.map((x, i) => (
          <button key={x.title} type="button" className="step" style={{ "--i": i } as CSSProperties} aria-pressed={i === step} onClick={() => setStep(i)}>
            <span className="step-title">{x.title}</span>{" "}
            <span className="step-sub">
              {x.company}, {x.to ? x.from.slice(-4) : "now"}
            </span>
            <span className="step-year" aria-hidden="true">{x.to ? `’${x.from.slice(-2)}` : "Now"}</span>
          </button>
        ))}
        <svg className="trail" aria-hidden="true">
          {arcs.map((d, i) => (
            <path key={i} d={d} data-on={i < step} style={{ "--i": i } as CSSProperties} />
          ))}
        </svg>
        <span
          className="ball"
          ref={ball}
          style={{ "--i": step } as CSSProperties}
          aria-hidden="true"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            held.current = true;
          }}
          onPointerMove={drag}
          onPointerUp={drop}
          onPointerCancel={drop}
        />
      </div>

      {/* without JavaScript the steps cannot open: every job stands here whole, for such a visitor and for the agents that read only the HTML (D79) */}
      <section className="plain" aria-label="Experience">
        {STEPS.toReversed().map((x) => (
          <article key={x.title}>
            <h2>
              {x.title}, {x.company}
            </h2>
            <p>
              {x.from} to {x.to ?? "now"}
              {x.place && `, ${x.place}`}
            </p>
            {x.detail && !x.detail.draft && (
              <>
                <ul>
                  {x.detail.did.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
                <p>Tools: {x.detail.tools.join(", ")}</p>
              </>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
