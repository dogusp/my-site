import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { wantsCv } from "../content/answers";
import { STEPS } from "../content/cv";
import { LINKS, NAME } from "../content/profile";
import type { Project } from "../content/projects";
import type { Docs } from "../github/parse";
import { Ask } from "./Ask";
import { Build } from "./Build";
import { Details } from "./Details";
import { Climb } from "./Climb";
import { icons } from "./icons";
import { Sky } from "./Sky";
import { useChat } from "./useChat";
import { useReleases } from "./useReleases";
import { info, pathOf, placeAt, titleOf, type View, VIEWS } from "./views";
import "./site.css";

/** A plain left click; the rest (a new tab, a download) stays the browser's. */
export const plain = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/**
 * The site (D54): one screen, three pages. Each page has its own address and its own HTML; once this runs,
 * going between them keeps the colours moving and the conversation open.
 */
export default function Site({ start, docs, builtAt }: { start: string; docs?: Docs; builtAt: string }) {
  const [place, setPlace] = useState(() => placeAt(start));
  const { view, project } = place;
  const [step, setStep] = useState(STEPS.length - 1);
  const { log, ai, ask, clear, busy } = useChat();
  const releases = useReleases();
  const main = useRef<HTMLElement>(null);
  /** Where the pressed card stood, for the message that grows out of it. */
  const from = useRef<DOMRect | null>(null);

  const go = useCallback((view: View, project?: Project) => {
    const path = pathOf({ view, project });
    if (pathOf(placeAt(location.pathname)) !== path) history.pushState(null, "", path);
    setPlace({ view, project });
  }, []);
  useEffect(() => {
    const back = () => setPlace(placeAt(location.pathname));
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);

  // for the tests: the page answers from here on
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const first = useRef(true);
  useEffect(() => {
    document.title = titleOf({ view, project });
    // a page change is announced by moving the focus to the new page, as loading it would
    if (!first.current) main.current?.focus({ preventScroll: true });
    first.current = false;
  }, [view, project]);

  const question = useCallback(
    (q: string, el?: Element | null) => {
      if (wantsCv(q)) return go("climb");
      from.current = el?.getBoundingClientRect() ?? null;
      go("ask");
      void ask(q);
    },
    [ask, go],
  );
  const openStep = useCallback(
    (i: number) => {
      setStep(i);
      go("climb");
    },
    [go],
  );

  return (
    <div className="site" data-view={view} data-ready={ready || undefined}>
      <Sky view={view} busy={busy} />
      <header className="top">
        <a
          className="brand"
          href="/"
          onClick={(e) => {
            if (!plain(e)) return;
            e.preventDefault();
            clear();
            go("ask");
          }}
        >
          {NAME.split(" ")[0]}
          <span className="brand-rest"> {NAME.split(" ").slice(1).join(" ")}</span>
        </a>
        <nav aria-label="Pages">
          {VIEWS.map((v) => (
            <a
              key={v.view}
              className="tab"
              href={v.path}
              aria-current={v.view === view ? "page" : undefined}
              onClick={(e) => {
                if (!plain(e)) return;
                e.preventDefault();
                go(v.view);
              }}
            >
              {v.name}
              {/* heard, not seen: what the name stands for */}
              <span className="sr">, {v.hint}</span>
            </a>
          ))}
        </nav>
        <div className="me">
          <a className="icon" href={LINKS.linkedin} aria-label="LinkedIn">
            {icons.linkedin}
          </a>
          <a className="icon" href={LINKS.github} aria-label="GitHub">
            {icons.github}
          </a>
        </div>
      </header>
      <main ref={main} tabIndex={-1} aria-label={project?.name ?? info(view).name}>
        {view === "ask" && <Ask log={log} ai={ai} ask={question} from={from} openStep={openStep} go={go} releases={releases} />}
        {view === "climb" && <Climb step={step} setStep={setStep} ask={question} builtAt={builtAt} />}
        {view === "build" && !project && <Build releases={releases} go={go} />}
        {project && <Details key={project.repo} p={project} r={project.release && (releases[project.repo] ?? project.release)} built={pathOf(place) === start ? (docs ?? null) : null} go={go} />}
      </main>
    </div>
  );
}
