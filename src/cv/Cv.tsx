import { EXTRAS, PRODUCTS, SKILLS, type Step, STEPS } from "../content/cv";
import { ABOUT, LINKS, NAME, ROLE, SITE } from "../content/profile";
import { RELEASED, repoUrl } from "../content/projects";
import "./cv.css";

const bare = (href: string) => href.replace("https://", "");

/** One job, with the lines that only the paper has room for. A draft never reaches it (D73). */
function Job({ s }: { s: Step }) {
  const d = s.detail?.draft ? undefined : s.detail;
  return (
    <section className="cv-job">
      <div className="cv-row">
        <h3>{s.title}</h3>
        <span>
          {s.from} – {s.to ?? "present"}
        </span>
      </div>
      <p className="cv-company">
        <b>{s.company}</b>
        {s.place && `, ${s.place}`}
      </p>
      {d && (
        <>
          <ul>
            {[...d.did, ...(d.more ?? [])].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="cv-tools">
            <b>Technologies:</b> {d.tools.join(", ")}
          </p>
        </>
      )}
    </section>
  );
}

/** The CV on A4 paper (794 CSS pixels wide): /print/cv, which the build prints to the PDF (D41, D75). */
export function Cv() {
  return (
    <article className="cv" aria-label={`${NAME}, CV`}>
      <header className="cv-head">
        <div>
          <h1>{NAME}</h1>
          <p className="cv-role">{ROLE}</p>
        </div>
        <p className="cv-links">
          <a href={SITE}>{bare(SITE)}</a>
          <a href={LINKS.linkedin}>LinkedIn</a>
          <a href={LINKS.github}>{bare(LINKS.github)}</a>
        </p>
      </header>

      <h2>Summary</h2>
      <p>{ABOUT}</p>

      <h2>Skills</h2>
      <dl className="cv-skills">
        {SKILLS.map((x) => (
          <div key={x.name}>
            <dt>{x.name}</dt>
            <dd>{x.items.join(", ")}</dd>
          </div>
        ))}
      </dl>

      <h2>Experience</h2>
      {STEPS.toReversed().map((s) => (
        <Job key={s.title} s={s} />
      ))}

      <h2>Projects</h2>
      <div className="cv-projects">
        <h3>Products at EasyContact AI</h3>
        <ul>
          {PRODUCTS.map((p) => (
            <li key={p.name}>
              <b>{p.name}.</b> {p.text}
            </li>
          ))}
        </ul>
        <h3>Open source</h3>
        <ul>
          {RELEASED.map((p) => (
            <li key={p.repo}>
              <b>{p.name}.</b> {p.text} Written in {p.stack}, GPL-3.0. <a href={repoUrl(p)}>{bare(repoUrl(p))}</a>
            </li>
          ))}
        </ul>
      </div>

      {EXTRAS.map((x) => (
        <section key={x.name} className="cv-extra">
          <h2>{x.name}</h2>
          {x.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
