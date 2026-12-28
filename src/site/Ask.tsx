import { type CSSProperties, type FormEvent, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { byId, CARDS } from "../content/answers";
import { shortName, STEPS } from "../content/cv";
import { EXPERIENCE, LINKS } from "../content/profile";
import { pageOf, type Project, PROJECTS, type Release } from "../content/projects";
import { icons } from "./icons";
import { fly, glide, still } from "./motion";
import { SHOTS } from "./shots";
import { plain } from "./Site";
import type { Exchange } from "./useChat";
import type { View } from "./views";

interface Props {
  /** An AI answers what is typed; without it the prepared answers do. */
  ai: boolean;
  log: Exchange[];
  ask: (q: string, el?: Element | null) => void;
  from: RefObject<DOMRect | null>;
  openStep: (i: number) => void;
  go: (v: View, p?: Project) => void;
  releases: Record<string, Release>;
}

const HELLO = "Hi, I’m Dogus. Ask me anything.".split(" ");
/** The browser runs a layout effect before it paints; on the server there is nothing to lay out. */
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Ask(p: Props) {
  const [text, setText] = useState("");
  // the question under the pointer shows in the box before it is asked
  const [hint, setHint] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const stood = useRef<DOMRect | null>(null);
  const talking = p.log.length > 0;

  const ask: Props["ask"] = (q, el) => {
    if (!talking) stood.current = form.current!.getBoundingClientRect();
    p.ask(q, el);
  };
  // the first question sends the box from the middle of the page to its foot
  useLayout(() => {
    if (talking && stood.current) fly(form.current!, stood.current);
    stood.current = null;
  }, [talking]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    ask(text);
    setText("");
  };
  return (
    <div className="ask" data-talking={talking}>
      {talking ? <Thread {...p} /> : <Hello />}
      <form className="box" ref={form} onSubmit={submit}>
        <label className="sr" htmlFor="q">
          Your question
        </label>
        <input id="q" type="text" autoComplete="off" enterKeyHint="send" maxLength={400} placeholder={(!talking && hint) || "Ask me anything"} data-hint={!talking && hint !== null} value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" aria-label="Ask">
          {icons.send}
        </button>
      </form>
      {!talking && <Questions ask={ask} setHint={setHint} />}
      <p className="note">
        {p.ai
          ? "Gemma, an open AI model at Cloudflare, answers from my CV and projects and can be wrong. Your question isn’t kept."
          : "The answers are prepared, from my CV and projects. Your question stays in your browser."}
      </p>
    </div>
  );
}

const Hello = () => (
  <div className="hello">
    <h1 aria-label={HELLO.join(" ")}>
      {HELLO.map((w, i) => (
        <span key={i} className="rise" style={{ animationDelay: `${i * 70}ms` }} aria-hidden="true">
          {w}{" "}
        </span>
      ))}
    </h1>
    <p>My work, my projects, how to reach me. Pick a question or write one.</p>
  </div>
);

/** The prepared questions on one sheet of glass; the dark mark slides to the one under the pointer or the focus. */
function Questions({ ask, setHint }: Pick<Props, "ask"> & { setHint: (q: string | null) => void }) {
  const [on, setOn] = useState<number | null>(null);
  const [mark, setMark] = useState<CSSProperties>();
  const show = (i: number, li: HTMLElement) => {
    setOn(i);
    setMark({ width: li.offsetWidth, height: li.offsetHeight, transform: `translate(${li.offsetLeft}px,${li.offsetTop}px)` });
    setHint(byId(CARDS[i].id)!.q);
  };
  const hide = () => {
    setOn(null);
    setHint(null);
  };
  return (
    <div className="questions" onPointerLeave={hide} onBlur={hide}>
      <span className="question-mark" style={mark} data-on={on !== null} aria-hidden="true" />
      <ul>
        {CARDS.map((c, i) => (
          <li key={c.id} data-on={i === on} onPointerEnter={(e) => e.pointerType === "mouse" && show(i, e.currentTarget)} onFocus={(e) => show(i, e.currentTarget)}>
            {/* a link, so that the question leads somewhere without JavaScript too */}
            <a
              className="question"
              href={c.href}
              onClick={(e) => {
                if (!plain(e)) return;
                e.preventDefault();
                ask(byId(c.id)!.q, e.currentTarget);
              }}
            >
              <span className="question-words">
                <span className="card-q">{byId(c.id)!.q}</span>
                <span className="card-sub">{c.sub}</span>
              </span>
              {c.shot && <img src={SHOTS[c.shot][0].src} alt="" />}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Thread({ log, ask, from, openStep, go, releases }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const height = useRef(0);
  const flown = useRef(0);
  const [more, setMore] = useState({ up: false, down: false });
  const last = log.at(-1)!;

  const look = () => {
    const b = box.current;
    if (b) setMore({ up: b.scrollTop > 8, down: b.scrollTop < b.scrollHeight - b.clientHeight - 8 });
  };
  useLayout(() => {
    const b = box.current!;
    const el = inner.current!;
    const grown = height.current ? el.offsetHeight - height.current : 0;
    height.current = el.offsetHeight;
    // an answer longer than the screen is read from its question down
    const q = el.querySelector<HTMLElement>(".turn:last-child")!;
    b.scrollTop = Math.min(b.scrollHeight - b.clientHeight, q.offsetTop - 8);
    // a streamed answer grows a line at a time; only a whole block glides
    if (last.state !== "writing") glide(el, grown);
    if (flown.current !== last.id) {
      flown.current = last.id;
      if (from.current) fly(q.querySelector<HTMLElement>(".said")!, from.current);
      from.current = null;
    }
    look();
  }, [last.id, last.text, last.state]);
  useEffect(() => {
    const seen = new ResizeObserver(look);
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);

  const by = (dir: 1 | -1) => box.current!.scrollBy({ top: dir * box.current!.clientHeight * 0.8, behavior: still() ? "auto" : "smooth" });

  return (
    <>
      <h1 className="sr">Your conversation with Dogus</h1>
      <div className="thread" ref={box} onScroll={look} tabIndex={0} role="group" aria-label="Messages">
        <div className="turns" ref={inner}>
          {log.map((x) => (
            <div key={x.id} className="turn">
              <p className="said">{x.q}</p>
              {x.state === "waiting" ? (
                <div className="dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
              ) : (
                <p className="answer">
                  {x.text.split(/(?<=\s)/).map((w, i) => (
                    <span key={i} className={w.includes("-") && w.length < 20 ? "word whole" : "word"} style={x.prepared ? { animationDelay: `${i * 24}ms` } : undefined}>
                      {w}
                    </span>
                  ))}
                </p>
              )}
              {x.state === "done" && (
                <>
                  <Shown x={x} openStep={openStep} go={go} releases={releases} />
                  {x === last && (
                    <div className="next">
                      {x.next.map((id) => (
                        <button key={id} type="button" className="chip" onClick={(e) => ask(byId(id)!.q, e.currentTarget)}>
                          {byId(id)!.q}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* the whole answer once, when it is complete: word by word would drown a screen reader */}
      <p className="sr" role="status">
        {last.state === "done" ? last.text : "Writing an answer"}
      </p>
      {(more.up || more.down) && (
        <div className="older">
          <button type="button" className="round" aria-label="Earlier messages" disabled={!more.up} onClick={() => by(-1)}>
            {icons.up}
          </button>
          <button type="button" className="round" aria-label="Later messages" disabled={!more.down} onClick={() => by(1)}>
            {icons.down}
          </button>
        </div>
      )}
    </>
  );
}

/** Under an answer: the companies, the projects or the links it speaks of. */
function Shown({ x, openStep, go, releases }: { x: Exchange } & Pick<Props, "openStep" | "go" | "releases">) {
  const { jobs, apps, links } = x.show ?? {};
  return (
    <>
      {jobs && (
        <ul className="jobs in">
          {jobs.map((company) => {
            const job = EXPERIENCE.find((e) => shortName(e.company) === company)!;
            const at = STEPS.findLastIndex((s) => s.company === company);
            const years = job.when.replace(/[A-Z][a-z]{2} /g, "").replace(" – ", " to ").replace("present", "now");
            return (
              <li key={company}>
                <button type="button" onClick={() => openStep(at)}>
                  <b>{company}</b>
                  <span className="job-title">{job.title ?? "Senior, lead, then manager"}</span>
                  <span className="job-years">{years}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {apps && (
        <ul className="apps in" data-n={apps.length}>
          {apps.map((repo) => {
            const p = PROJECTS.find((a) => a.repo === repo)!;
            return (
              <li key={repo}>
                <a
                  className="card app"
                  href={pageOf(p)}
                  onClick={(e) => {
                    if (!plain(e)) return;
                    e.preventDefault();
                    go("build", p);
                  }}
                >
                  {/* a design is not shown as if it were the program */}
                  {p.release && <img src={SHOTS[repo][0].src} alt="" />}
                  <span className="app-words">
                    <span className="app-head">
                      <b>{p.name}</b>
                      <span className="app-badge">{releases[repo]?.version ?? "Under development"}</span>
                    </span>
                    <span>{p.text}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
      {links && (
        <div className="next in">
          <a className="chip strong" href={LINKS.linkedin}>
            LinkedIn
          </a>
          <a className="chip strong" href={LINKS.github}>
            GitHub
          </a>
        </div>
      )}
    </>
  );
}
