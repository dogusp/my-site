import { type CSSProperties, useEffect, useRef, useState } from "react";
import { day, pageOf, type Project, PROJECTS, type Release, repoUrl } from "../content/projects";
import { lean } from "./motion";
import { SHOTS } from "./shots";
import { plain } from "./Site";
import type { View } from "./views";

type Go = (v: View, p?: Project) => void;

/** All the projects in one bar; the chosen one has the stage. */
export function Build({ releases, go }: { releases: Record<string, Release>; go: Go }) {
  const [on, setOn] = useState(0);
  // the other projects' pictures load once the page runs, so changing the project shows them at once
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div className="build">
      <h1 className="sr">Projects</h1>
      {PROJECTS.map((p, i) => (
        <Show key={p.repo} p={p} r={p.release && (releases[p.repo] ?? p.release)} on={i === on} load={ready || i === on} go={go} />
      ))}
      <div className="picks" role="group" aria-label="Choose a project" style={{ "--i": on, "--column": on % 3, "--row": Math.floor(on / 3) } as CSSProperties}>
        <span className="pick-mark" aria-hidden="true" />
        {PROJECTS.map((p, i) => (
          <button key={p.repo} type="button" className="pick" aria-pressed={i === on} onClick={() => setOn(i)}>
            <b>{p.name}</b> <span>{p.release ? (releases[p.repo] ?? p.release).version : "In development"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Show({ p, r, on, load, go }: { p: Project; r?: Release; on: boolean; load: boolean; go: Go }) {
  const deck = useRef<HTMLDivElement>(null);
  return (
    <article className="project" data-on={on} aria-labelledby={p.repo} onPointerMove={(e) => e.pointerType === "mouse" && lean(deck.current!, e)} onPointerLeave={() => lean(deck.current!, null)}>
      <div className="project-words">
        <div className="project-head">
          <h2 className="project-name" id={p.repo}>
            {p.name}
          </h2>
          <p className="project-text">{p.text}</p>
        </div>
        {r ? (
          <div className="news">
            <p>
              <a href={`${repoUrl(p)}/releases/tag/${r.version}`} aria-label={`${r.version}, its release notes`}>
                <code>{r.version}</code>
              </a>{" "}
              <time dateTime={r.date.slice(0, 10)}>{day(r.date)}</time>
            </p>
            {r.news.length > 0 ? (
              <>
                <h3>New in {r.version}</h3>
                <ul>
                  {r.news.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </>
            ) : (
              <a className="text-button" href={`${repoUrl(p)}/releases/tag/${r.version}`}>
                What’s new in {r.version}
              </a>
            )}
          </div>
        ) : (
          <div className="news">
            <h3>In development</h3>
            <p>{p.status}</p>
          </div>
        )}
        <div className="actions">
          {r && (
            <a className="button" href={`${repoUrl(p)}/releases/latest`}>
              Get {r.version}
            </a>
          )}
          <a
            className={r ? "button quiet" : "button"}
            href={pageOf(p)}
            aria-label={`Details of ${p.name}`}
            onClick={(e) => {
              if (!plain(e)) return;
              e.preventDefault();
              go("build", p);
            }}
          >
            Details
          </a>
          <a className="button quiet" href={repoUrl(p)}>
            Source
          </a>
        </div>
      </div>
      <div className="stage">
        <div className="deck" ref={deck}>
          {SHOTS[p.repo] ? <Windows p={p} load={load} /> : <Plan p={p} />}
        </div>
      </div>
    </article>
  );
}

/** The project's pictures as a stack of windows; a press brings the next one, or the one pressed, to the front. */
export function Windows({ p, load }: { p: Project; load: boolean }) {
  const shots = SHOTS[p.repo];
  const [front, setFront] = useState(0);
  return shots.map((s, i) => {
    const back = (i - front + shots.length) % shots.length;
    return (
      <button
        key={s.src}
        type="button"
        className="window"
        style={{ "--back": back } as CSSProperties}
        aria-label={back ? `Show ${s.alt}` : `${p.name}: picture ${i + 1} of ${shots.length}, ${s.alt}. Show the next`}
        onClick={() => setFront(back ? i : (i + 1) % shots.length)}
      >
        <img src={s.src} alt="" width={1280} height={800} loading={load ? "eager" : "lazy"} />
      </button>
    );
  });
}

/** A project with nothing to picture yet: its window holds what it is meant to do. */
export function Plan({ p }: { p: Project }) {
  return (
    <div className="window plan" style={{ "--back": 0 } as CSSProperties}>
      <h3>What {p.name} is meant to do</h3>
      <ul>
        {p.plan!.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  );
}
