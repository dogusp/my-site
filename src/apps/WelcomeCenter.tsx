import { useEffect, useState } from "react";
import release from "../generated/release.json";
import { AppIcon } from "../desktop/AppIcon";
import { Glyph } from "../desktop/Glyph";
import { markWelcomed, useDesktop } from "../desktop/store";
import { ABOUT, LINKS, NAME, ROLE } from "../content/profile";
import { inFirefox, openUrl } from "./links";
import { openIn } from "./open";

/** The pages, as plasma-welcome titles them in its header (D39). */
export const WELCOME_PAGES = ["Welcome", "My Projects", "This Desktop"] as const;

/**
 * A link with Kirigami's external-link mark, as Welcome Center draws "Learn more about…": into the
 * desktop's Firefox when it can show the page, otherwise a plain link to a new tab (D43).
 */
function External({ url, children }: { url: string; children: string }) {
  if (!inFirefox(url))
    return (
      <a className="welcome-link" href={url} target="_blank" rel="noopener noreferrer">
        {children}
        <Glyph name="external-link" size={14} />
      </a>
    );
  return (
    <button type="button" className="welcome-link" onClick={() => openUrl(url)}>
      {children}
      <Glyph name="external-link" size={14} />
    </button>
  );
}

/** Links to the owner: LinkedIn in a new tab, GitHub in Firefox, the CV in Okular (D41, D43). */
export function ProfileLinks() {
  return (
    <span className="profile-links">
      <External url={LINKS.linkedin}>LinkedIn</External>
      <External url={LINKS.github}>GitHub</External>
      <button type="button" className="welcome-link" onClick={() => openIn("okular")}>
        CV
      </button>
    </span>
  );
}

/** The owner's initial on the accent, as the lock screen shows their account. */
export function Avatar({ size }: { size: number }) {
  return (
    <span className="avatar" aria-hidden="true" style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}>
      {NAME[0]}
    </span>
  );
}

/**
 * KDE's Welcome Center (plasma-welcome 6.8.4), measured from the real app (D39): the page's title and a
 * menu in the header, the page, and a footer with Skip, the page's dots and Next, Back or Finish. It opens
 * by itself on the first visit; afterwards it is under the system menu's Recent Items.
 */
export function WelcomeCenter() {
  const [page, setPage] = useState(0);
  const close = useDesktop((s) => s.close);
  useEffect(markWelcomed, []);
  const last = page === WELCOME_PAGES.length - 1;

  return (
    <div className="welcome">
      <div className="welcome-header">
        <h2>{WELCOME_PAGES[page]}</h2>
        <button type="button" className="icon-button" aria-label="Menu" title="Menu">
          <Glyph name="application-menu" />
        </button>
      </div>

      <div className="welcome-page">
        {page === 0 && (
          <>
            <div className="welcome-me">
              <Avatar size={72} />
              <div>
                <h3>{NAME}</h3>
                <p className="soft">{ROLE}</p>
              </div>
            </div>
            {ABOUT.map((p) => (
              <p key={p} className="soft">
                {p}
              </p>
            ))}
            <ProfileLinks />
            <p className="welcome-foot muted">Next: my projects, and how this desktop works.</p>
          </>
        )}
        {page === 1 && (
          <>
            <p>Each of my open source projects is an app on this desktop. my-kde is the first.</p>
            <button type="button" className="welcome-app" onClick={() => openIn("mykde")}>
              <AppIcon app="mykde" size={128} />
              <span className="welcome-app-name">my-kde</span>
              <span className="muted">
                v{release.version} · {release.license}
              </span>
            </button>
            <p className="welcome-foot muted">Click it to open the app, or find it in the system menu under Recent Items.</p>
          </>
        )}
        {page === 2 && (
          <>
            <p>This desktop works like the one it copies, Fedora 45 with KDE Plasma 6.8 and my-kde:</p>
            <ul className="soft welcome-list">
              <li>The mark at the top left opens the system menu (Alt+F1), with every app under Recent Items.</li>
              <li>Alt+W opens Overview: the open windows side by side, and a search that finds the apps.</li>
              <li>Alt+` switches between windows, as Alt+Tab does on the desktop.</li>
              <li>At the top right are notifications, the Control Center and the clock, which opens the calendar.</li>
              <li>System Settings changes the theme, the accent and the wallpaper.</li>
              <li>Konsole, Dolphin and Kate open the my-kde repository.</li>
            </ul>
            <p className="welcome-foot muted">Welcome Center stays under Recent Items, to read this again.</p>
          </>
        )}
      </div>

      <div className="welcome-footer">
        <button type="button" className="flat-button" onClick={() => close("welcome")}>
          <Glyph name="window-close" />
          Skip
        </button>
        <span className="welcome-dots" aria-label={`Page ${page + 1} of ${WELCOME_PAGES.length}`} role="img">
          {WELCOME_PAGES.map((p, i) => (
            <span key={p} className={i === page ? "on" : undefined} />
          ))}
        </span>
        <span className="welcome-nav">
          {page > 0 && (
            <button type="button" className="flat-button" onClick={() => setPage(page - 1)}>
              <Glyph name="go-previous" />
              Back
            </button>
          )}
          {last ? (
            <button type="button" className="flat-button" onClick={() => close("welcome")}>
              <Glyph name="dialog-ok-apply" />
              Finish
            </button>
          ) : (
            <button type="button" className="flat-button" onClick={() => setPage(page + 1)}>
              Next
              <Glyph name="go-next" />
            </button>
          )}
        </span>
      </div>
    </div>
  );
}
