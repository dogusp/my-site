import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Glyph } from "../desktop/Glyph";
import {
  cleanReadme,
  GitHubError,
  githubRoute,
  languageColour,
  loadReadme,
  loadRepo,
  loadRepos,
  loadUser,
  monthYear,
  shortDate,
  type Repo,
  type User,
} from "./github";
import { inFirefox } from "./links";

type Load<T> = { state: "loading" } | { state: "done"; value: T } | { state: "failed"; error: GitHubError["kind"] };

/** A promise as the state of a page: loading, done or failed; a new key starts again. */
function useLoad<T>(key: string, load: () => Promise<T>): Load<T> {
  const [s, set] = useState<Load<T>>({ state: "loading" });
  useEffect(() => {
    let live = true;
    set({ state: "loading" });
    load().then(
      (value) => live && set({ state: "done", value }),
      (e: unknown) => live && set({ state: "failed", error: e instanceof GitHubError ? e.kind : "network" }),
    );
    return () => {
      live = false;
    };
    // the key names what is loaded
  }, [key]);
  return s;
}

/** The link out to the real page, in the visitor's browser (D43). */
function OnGitHub({ url, children = "Open on github.com" }: { url: string; children?: string }) {
  return (
    <a className="gh-out" href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <Glyph name="external-link" size={14} />
    </a>
  );
}

function Failed({ error, url }: { error: GitHubError["kind"]; url: string }) {
  const text = {
    limit: "GitHub answers 60 requests an hour from one visitor who is not signed in, and this hour's are used up.",
    missing: "GitHub has no page at this address.",
    network: "GitHub could not be reached.",
  }[error];
  return (
    <div className="gh-message" role="alert">
      <p>{text}</p>
      <OnGitHub url={url} />
    </div>
  );
}

function Meta({ repo }: { repo: Repo }) {
  return (
    <span className="gh-meta">
      {repo.language && (
        <span>
          <i className="gh-dot" style={{ background: languageColour(repo.language) }} />
          {repo.language}
        </span>
      )}
      {repo.license && repo.license.spdx_id !== "NOASSERTION" && <span>{repo.license.spdx_id}</span>}
      <span>Updated {shortDate(repo.pushed_at)}</span>
    </span>
  );
}

function Profile({ user, go }: { user: string; go: (url: string) => void }) {
  const profile = useLoad<[User, Repo[]]>(`profile:${user}`, () => Promise.all([loadUser(user), loadRepos(user)]));
  if (profile.state === "loading") return <p className="gh-loading muted">Loading…</p>;
  if (profile.state === "failed") return <Failed error={profile.error} url={`https://github.com/${user}`} />;
  const [u, repos] = profile.value;
  const shown = repos.filter((r) => !r.fork);
  return (
    <>
      <div className="gh-me">
        <span className="avatar" aria-hidden="true" style={{ width: 72, height: 72, fontSize: 32 }}>
          {(u.name ?? u.login)[0].toUpperCase()}
        </span>
        <div>
          <h1>{u.name ?? u.login}</h1>
          <p className="muted">
            {u.login} · on GitHub since {monthYear(u.created_at)} · {u.public_repos} public{" "}
            {u.public_repos === 1 ? "repository" : "repositories"}
          </p>
        </div>
      </div>
      <h2>Repositories · recently pushed</h2>
      {shown.length === 0 ? (
        <p className="muted">No public repositories.</p>
      ) : (
        <ul className="gh-repos">
          {shown.map((r) => (
            <li key={r.name}>
              <a
                className="gh-repo"
                href={r.html_url}
                onClick={(e) => {
                  e.preventDefault();
                  go(r.html_url);
                }}
              >
                <span className="gh-name">{r.name}</span>
                {r.description && <span className="soft">{r.description}</span>}
                <Meta repo={r} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Readme({ repo, go }: { repo: Repo; go: (url: string) => void }) {
  const readme = useLoad(`readme:${repo.full_name}`, () => loadReadme(...(repo.full_name.split("/") as [string, string])));
  const body = useRef<HTMLDivElement>(null);
  if (readme.state === "loading") return <p className="gh-loading muted">Loading README…</p>;
  if (readme.state === "failed") return <Failed error={readme.error} url={repo.html_url} />;
  if (readme.value === null) return <p className="muted">This repository has no README.</p>;
  const html = cleanReadme(readme.value, repo, inFirefox);

  // links this Firefox shows stay in it; a link to a heading scrolls to it
  const click = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest("a");
    if (!a) return;
    if (a.hasAttribute("data-anchor")) {
      e.preventDefault();
      const id = a.getAttribute("href")!.slice(1);
      body.current?.querySelector(`[id="${CSS.escape(id)}"]`)?.scrollIntoView();
    } else if (a.hasAttribute("data-inside")) {
      e.preventDefault();
      go(a.href);
    }
  };
  return (
    <section className="gh-readme" aria-label="README.md">
      <div className="gh-readme-head">README.md</div>
      {/* GitHub's own rendering, reduced to Markdown's tags and attributes by cleanReadme */}
      <div className="gh-md" ref={body} onClick={click} dangerouslySetInnerHTML={{ __html: html }} />
    </section>
  );
}

function RepoPage({ user, repo, go }: { user: string; repo: string; go: (url: string) => void }) {
  const r = useLoad(`repo:${user}/${repo}`, () => loadRepo(user, repo));
  if (r.state === "loading") return <p className="gh-loading muted">Loading…</p>;
  if (r.state === "failed") return <Failed error={r.error} url={`https://github.com/${user}/${repo}`} />;
  const p = r.value;
  const [owner, name] = p.full_name.split("/");
  const profile = `https://github.com/${owner}`;
  return (
    <>
      <h1 className="gh-crumb">
        <a
          href={profile}
          onClick={(e) => {
            e.preventDefault();
            go(profile);
          }}
        >
          {owner}
        </a>{" "}
        / <b>{name}</b>
      </h1>
      {p.description && <p className="soft gh-description">{p.description}</p>}
      <Meta repo={p} />
      <Readme repo={p} go={go} />
    </>
  );
}

/**
 * A github.com address in the desktop's Firefox (D44), drawn by the site from GitHub's public API, in
 * my-kde's style: a profile with its repositories, or a repository with its README. Any other GitHub
 * address says so and links to the real page.
 */
export function GitHubPage({ url, go }: { url: string; go: (url: string) => void }) {
  const route = githubRoute(url);
  let page: ReactNode;
  if (route.kind === "profile") page = <Profile key={route.user} user={route.user} go={go} />;
  else if (route.kind === "repo") page = <RepoPage key={`${route.user}/${route.repo}`} user={route.user} repo={route.repo} go={go} />;
  else
    page = (
      <div className="gh-message">
        <p>Here, GitHub shows profiles and the front pages of repositories.</p>
        <OnGitHub url={url} />
      </div>
    );
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [url]);
  return (
    <div className="gh" ref={scroller}>
      <div className="gh-strip">
        <span>From GitHub's public API, as of the visit</span>
        <OnGitHub url={url} />
      </div>
      <div className="gh-wrap">{page}</div>
    </div>
  );
}
