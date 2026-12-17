import type { MouseEvent } from "react";
import release from "../generated/release.json";
import { CV_ABOUT, EXPERIENCE, LINKS, NAME, ROLE, SITE } from "../content/profile";
import { MYKDE_DESCRIPTION } from "../apps/mykdeCopy";
import { inFirefox } from "../apps/links";
import "./cv.css";

/**
 * The CV, one A4 page (794 x 1123 CSS pixels): what Okular shows and what /cv/ prints to the PDF (D41).
 * onLink, given, takes the clicks of the links the desktop's Firefox can show (D43).
 */
export function Cv({ onLink }: { onLink?: (url: string) => void }) {
  // on the desktop, a link the desktop's Firefox can show goes there; the rest open in a new tab (D43)
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!onLink || !inFirefox(e.currentTarget.href)) return;
    e.preventDefault();
    onLink(e.currentTarget.href);
  };
  const a = (href: string, text: string) => (
    <a href={href} onClick={click} {...(onLink && { target: "_blank", rel: "noopener noreferrer" })}>
      {text}
    </a>
  );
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
            {job.roles && (
              <ul className="cv-roles">
                {job.roles.map((r) => (
                  <li key={r.title}>
                    <b>{r.title}</b> · {r.when}
                    {r.where && <div className="cv-where">{r.where}</div>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
      <h2>Open source</h2>
      <p>
        <b>my-kde</b> · v{release.version} · {release.license} · {a(LINKS.mykde, "github.com/dogusp/my-kde")}
        <br />
        {MYKDE_DESCRIPTION}
      </p>
    </article>
  );
}
