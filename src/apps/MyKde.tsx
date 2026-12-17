import release from "../generated/release.json";
import { AppIcon } from "../desktop/AppIcon";
import { useDesktop } from "../desktop/store";
import { openIn } from "./open";
import { REPO } from "../fs/fs";

/** "2026-12-17" as "17 Dec 2026". */
export function releaseDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso + "T00:00:00Z"),
  );
}

/** The my-kde app, as drawn in S2: the release, what it is (from its README), its screenshot, three ways on. */
export function MyKde() {
  const variant = useDesktop((s) => s.variant);
  const dock = useDesktop((s) => s.dock);
  const shot = `${variant}${dock ? "-dock" : ""}`;
  const alt = `my-kde, ${variant}${dock ? ", with the dock" : ""}`;

  return (
    <div className="mykde">
      <div className="mykde-head">
        <AppIcon app="mykde" size={48} />
        <div>
          <h2>my-kde</h2>
          <p className="soft mykde-meta">
            <span className="dot" aria-hidden="true" />v{release.version}, released {releaseDate(release.date)} ·{" "}
            {release.license}
          </p>
        </div>
      </div>
      <p className="soft">
        A KDE Plasma 6 theme for long days at the screen. Colours, Plasma style, window decoration, application style,
        icons, Konsole, Kate, VS Code, JetBrains IDEs, wallpaper and the top bar widgets all come from one palette.
      </p>
      <img className="mykde-shot" src={`/mykde/screenshots/${shot}.jpg`} alt={alt} draggable={false} />
      <div className="mykde-actions">
        <button type="button" className="button primary" onClick={() => openIn("konsole")}>
          Install
        </button>
        <button type="button" className="button" onClick={() => openIn("kate", `${REPO}/CHANGELOG.md`)}>
          Changelog
        </button>
        <a className="button" href="https://github.com/dogusp/my-kde" target="_blank" rel="noopener noreferrer">
          Source
        </a>
      </div>
    </div>
  );
}
