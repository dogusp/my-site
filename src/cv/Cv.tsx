import { CV_ABOUT, EXPERIENCE, LINKS, NAME, ROLE, SITE } from "../content/profile";
import { EXTRAS, STEPS } from "../content/cv";
import { RELEASED, repoUrl } from "../content/projects";
import "./cv.css";

/** What the owner did in a job; example text (D60) never reaches the paper. */
function Did({ title }: { title: string }) {
  const s = STEPS.find((x) => x.title === title);
  if (!s || s.example) return null;
  return (
    <ul className="cv-did">
      {s.did.map((d) => (
        <li key={d}>{d}</li>
      ))}
      {s.results.map((r) => (
        <li key={r.label}>
          <b>{r.figure}</b> {r.label}
        </li>
      ))}
      <li>{s.tools.join(", ")}</li>
    </ul>
  );
}

/** The CV on A4 paper (794 CSS pixels wide): /print/cv, which the build prints to the PDF (D41). */
export function Cv() {
  const a = (href: string, text: string) => <a href={href}>{text}</a>;
  return (
    <article className="cv" aria-label={`${NAME}, CV`}>
      <header className="cv-head">
        <span className="cv-avatar" aria-hidden="true">
          {NAME[0]}
        </span>
        <div>
          <h1>{NAME}</h1>
          <p className="cv-role">{ROLE}</p>
        </div>
        <p className="cv-links">
          {a(SITE, new URL(SITE).host)}
          <br />
          {a(LINKS.linkedin, "LinkedIn")} · {a(LINKS.github, "github.com/dogusp")}
        </p>
      </header>
      <h2>About</h2>
      <p>{CV_ABOUT}</p>
      <h2>Experience</h2>
      {EXPERIENCE.map((job) => (
        <div className="cv-job" key={job.company}>
          <div className="cv-when">{job.when}</div>
          <div>
            {job.title ? (
              <>
                <b>{job.title}</b> · {job.company}
              </>
            ) : (
              <b>{job.company}</b>
            )}
            {job.note && <div className="cv-where">{job.note}</div>}
            {job.title && <Did title={job.title} />}
            {job.roles && (
              <ul className="cv-roles">
                {job.roles.map((r) => (
                  <li key={r.title}>
                    <b>{r.title}</b> · {r.when}
                    {r.where && <div className="cv-where">{r.where}</div>}
                    <Did title={r.title} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
      <h2>Open source</h2>
      {RELEASED.map((p) => (
        <p key={p.repo}>
          <b>{p.name}</b> · {p.release!.version} · GPL-3.0 · {a(repoUrl(p), repoUrl(p).replace("https://", ""))}
          <br />
          {p.text}
        </p>
      ))}
      {EXTRAS.filter((x) => x.text).map((x) => (
        <section key={x.name}>
          <h2>{x.name}</h2>
          <p>{x.text}</p>
        </section>
      ))}
    </article>
  );
}
