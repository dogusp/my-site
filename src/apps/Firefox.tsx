import { useEffect, useState, type FormEvent } from "react";
import { Glyph } from "../desktop/Glyph";
import { Icon } from "../desktop/AppIcon";
import { useDesktop } from "../desktop/store";
import { TitleButtons, useTitleHandlers } from "../desktop/Window";
import { embeddable, hostOf, useFirefox } from "./firefoxStore";
import { githubTitle, isGitHub } from "./github";
import { GitHubPage } from "./GitHubPage";

/** What an address typed in the bar means: a URL as it is, or https:// in front of a bare host. */
export function normalizeUrl(typed: string): string | null {
  const t = typed.trim();
  if (!t) return null;
  if (/^https?:\/\//i.test(t)) return t;
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(t)) return "https://" + t;
  return null;
}

/** The tab's title: the page's own, or Firefox's for a page it cannot show (D42). */
export function tabTitle(url: string, pageTitle: string | null, origin: string): string {
  if (isGitHub(url)) return githubTitle(url);
  if (embeddable(url, origin) === null) return "Problem loading page";
  return pageTitle ?? hostOf(url);
}

/**
 * Firefox 162 as Fedora ships it, measured from the real app (D42): client-side decorations, so its tab
 * strip is the title bar; the navigation bar with the address; the page. This site's own pages load in it,
 * and GitHub's profiles and repositories are drawn from its public API (D44).
 * Other sites refuse to be embedded (X-Frame-Options, frame-ancestors), and Firefox says so with its own
 * page, whose button opens the site in a new window: the visitor's browser.
 */
export function Firefox({ live = true }: { live?: boolean }) {
  const { url, back, ahead, loads, go, goBack, goForward, reload } = useFirefox();
  const title = useTitleHandlers();
  const close = useDesktop((s) => s.close);
  const origin = typeof location === "undefined" ? "" : location.origin;
  const src = embeddable(url, origin);
  const [pageTitle, setPageTitle] = useState<string | null>(null);
  const [typed, setTyped] = useState(url);
  useEffect(() => {
    setTyped(url);
    setPageTitle(null);
  }, [url]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = normalizeUrl(typed);
    if (next) go(next);
    else setTyped(url);
  };

  return (
    <div className="firefox">
      <div className="firefox-tabs" onPointerDown={title.onPointerDown} onDoubleClick={title.onDoubleClick}>
        <div className="firefox-tab" aria-current="page">
          <Icon name="firefox" size={16} />
          <span>{tabTitle(url, pageTitle, origin)}</span>
          <button type="button" className="firefox-tab-close" aria-label="Close Tab" title="Close Tab" onClick={() => close("firefox")}>
            <Glyph name="window-close" />
          </button>
        </div>
        <span className="firefox-new" aria-hidden="true">
          <Glyph name="list-add" />
        </span>
        <TitleButtons />
      </div>

      <form className="firefox-nav" onSubmit={submit}>
        <span className="firefox-tool" aria-hidden="true">
          <Glyph name="sidebar-show" />
        </span>
        <button type="button" className="icon-button" aria-label="Back" title="Back" disabled={!back.length} onClick={goBack}>
          <Glyph name="go-previous" />
        </button>
        <button type="button" className="icon-button" aria-label="Forward" title="Forward" disabled={!ahead.length} onClick={goForward}>
          <Glyph name="go-next" />
        </button>
        <button type="button" className="icon-button" aria-label="Reload" title="Reload" onClick={reload}>
          <Glyph name="view-refresh" />
        </button>
        <label className="firefox-url">
          <Glyph name="security-high" />
          <input
            aria-label="Address"
            value={typed}
            spellCheck={false}
            tabIndex={live ? 0 : -1}
            onChange={(e) => setTyped(e.target.value)}
            onFocus={(e) => e.target.select()}
          />
          <Glyph name="non-starred" />
        </label>
        <span className="firefox-tool" aria-hidden="true">
          <Glyph name="user-identity" />
        </span>
        <span className="firefox-tool" aria-hidden="true">
          <Glyph name="application-x-addon" />
        </span>
        <span className="firefox-tool" aria-hidden="true">
          <Glyph name="application-menu" />
        </span>
      </form>

      <div className="firefox-page">
        {!live ? null : isGitHub(url) ? (
          <GitHubPage key={loads} url={url} go={go} />
        ) : src !== null ? (
          <iframe
            key={src + loads}
            src={src}
            title={pageTitle ?? hostOf(url)}
            onLoad={(e) => {
              try {
                setPageTitle(e.currentTarget.contentDocument?.title || null);
              } catch {
                setPageTitle(null);
              }
            }}
          />
        ) : (
          <div className="firefox-error" role="alert">
            <Glyph name="dialog-warning" size={96} />
            <div>
              <h1>Firefox Can’t Open This Page</h1>
              <p>
                To protect your security, {hostOf(url)} will not allow Firefox to display the page if another site has
                embedded it. To see this page, you need to open it in a new window.
              </p>
              <button
                type="button"
                className="button primary"
                onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
              >
                Open Site in New Window
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
