import { type CSSProperties, Fragment, type ReactNode, useEffect, useRef, useState } from "react";
import { choiceOf, day, type Project, type Release, repoUrl } from "../content/projects";
import { type Block, type Docs, type Inline, type Milestone, plainText } from "../github/parse";
import { Windows } from "./Build";
import { Downloads } from "./Downloads";
import { lean } from "./motion";
import { SHOTS } from "./shots";
import { plain } from "./Site";
import { useDocs } from "./useDocs";
import type { View } from "./views";

/** A project's own page (D67, D71): one text from top to bottom, made from what its repository says. */
export function Details({ p, r, built, go }: { p: Project; r?: Release; built: Docs | null; go: (v: View) => void }) {
  const docs = useDocs(p, built, r?.version);
  const shots = SHOTS[p.repo];
  const deck = useRef<HTMLDivElement>(null);
  return (
    <article className="details" aria-labelledby="details-name" onPointerMove={(e) => deck.current && e.pointerType === "mouse" && lean(deck.current, e)}>
      <div className="details-side">
        <a
          className="text-button back"
          href={choiceOf(p)}
          onClick={(e) => {
            if (!plain(e)) return;
            e.preventDefault();
            go("build");
            // back to the project one came from
            history.replaceState(history.state, "", choiceOf(p));
          }}
        >
          <span aria-hidden="true">←</span>&nbsp;All projects
        </a>
        <div>
          <h1 id="details-name">{p.name}</h1>
          <p className="details-text">{p.text}</p>
        </div>
        <p className="details-version">
          {r ? (
            <>
              <code>{r.version}</code> <time dateTime={r.date.slice(0, 10)}>{day(r.date)}</time>
            </>
          ) : (
            "In development"
          )}
        </p>
        <div className="actions">
          {r && <Downloads p={p} r={r} />}
          <a className={r ? "button quiet" : "button"} href={repoUrl(p)}>
            Source
          </a>
        </div>
      </div>
      <div className="reader" role="region" aria-label={`About ${p.name}`} tabIndex={0}>
        {shots && (
          <div className="stage">
            <div className="deck" ref={deck}>
              <Windows p={p} load />
            </div>
          </div>
        )}
        {docs ? (
          <>
            {!shots && <Progress all={docs.roadmap} />}
            {docs.sections.map((x) =>
              x.id === "overview" ? (
                <section key={x.id} className="about">
                  <Text blocks={x.blocks} readme={repoUrl(p)} />
                </section>
              ) : (
                <section key={x.id} className="part" aria-labelledby={x.id}>
                  <h2 id={x.id}>{x.title}</h2>
                  <div className="part-text">
                    <Text blocks={x.blocks} readme={repoUrl(p)} />
                  </div>
                </section>
              ),
            )}
            {/* no README yet: what is known here stands in for it */}
            {docs.sections.length === 0 && (
              <section className="about">
                <p>{p.status ?? p.text}</p>
              </section>
            )}
            {shots && docs.roadmap.length > 0 && (
              <section className="part wide" aria-labelledby="roadmap">
                <h2 id="roadmap">Roadmap</h2>
                <Progress all={docs.roadmap} />
              </section>
            )}
            {docs.sections.length > 0 && (
              <a className="text-button more" href={`${repoUrl(p)}#readme`}>
                Read the rest on GitHub
              </a>
            )}
          </>
        ) : (
          <p role="status">Reading {p.name}’s page</p>
        )}
      </div>
    </article>
  );
}

const MARKS = { done: "Done", doing: "In progress", planned: "Planned" } as const;

/** How far a project without a release is: its milestones as steps, on a phone one under the other. */
function Progress({ all }: { all: Milestone[] }) {
  if (!all.length) return null;
  return (
    <ol className="progress" data-many={all.length > 8 || undefined} aria-label="Milestones" style={{ "--n": all.length } as CSSProperties}>
      {all.map((m, i) => (
        <li key={m.id} data-state={m.state} style={{ "--i": i } as CSSProperties}>
          <b>{m.title}</b> {m.state && <span>{MARKS[m.state]}</span>}
        </li>
      ))}
    </ol>
  );
}

/** What a README says, drawn from plain data: no markup of its own gets here (src/github/parse.ts). */
function Text({ blocks, readme }: { blocks: Block[]; readme: string }) {
  const line = (c: Inline[]): ReactNode =>
    c.map((x, i) => {
      if (typeof x === "string") return <Fragment key={i}>{x}</Fragment>;
      if (x.t === "code") return <code key={i}>{x.v}</code>;
      if (x.t === "b") return <b key={i}>{line(x.c)}</b>;
      if (x.t === "i") return <i key={i}>{line(x.c)}</i>;
      // a link to another part of the README leads there
      return (
        <a key={i} href={x.to.startsWith("#") ? readme + x.to : x.to}>
          {line(x.c)}
        </a>
      );
    });
  const item = (bs: Block[]): ReactNode => (bs.length > 0 && bs[0].t === "p" ? [<Fragment key="p">{line(bs[0].c)}</Fragment>, ...draw(bs.slice(1))] : draw(bs));
  const draw = (bs: Block[]): ReactNode[] =>
    bs.map((b, i) => {
      switch (b.t) {
        case "p":
          return <p key={i}>{line(b.c)}</p>;
        case "h":
          return b.l === 3 ? <h2 key={i}>{line(b.c)}</h2> : <h3 key={i}>{line(b.c)}</h3>;
        case "ul":
        case "ol": {
          const List = b.t;
          return (
            <List key={i}>
              {b.i.map((x, j) => (
                <li key={j}>{item(x)}</li>
              ))}
            </List>
          );
        }
        case "quote":
          return <blockquote key={i}>{draw(b.c)}</blockquote>;
        case "code":
          return <Code key={i} text={b.v} />;
        case "table":
          return (
            // a wide table scrolls by itself, by keyboard too
            <div key={i} className="table" role="group" aria-label={b.h.length ? `Table: ${b.h.map(plainText).join(", ")}` : `Table ${i + 1}`} tabIndex={0}>
              <table>
                {b.h.length > 0 && (
                  <thead>
                    <tr>
                      {b.h.map((c, j) => (
                        <th key={j} scope="col">
                          {line(c)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {b.r.map((row, j) => (
                    <tr key={j}>
                      {row.map((c, k) => (
                        <td key={k}>{line(c)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
      }
    });
  return draw(blocks);
}

function Code({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <div className="code">
      <pre tabIndex={0} role="group" aria-label="Code">
        {text}
      </pre>
      {/* without the clipboard (an old browser, a refusal) the text can still be selected */}
      <button type="button" className="live" onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}>
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
