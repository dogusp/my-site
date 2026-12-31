import { type CSSProperties, useSyncExternalStore } from "react";
import { downloads, urlOf, systemIn, SYSTEMS, systemsOf } from "../content/downloads";
import { type Project, type Release, repoUrl } from "../content/projects";
import { icons } from "./icons";

const never = () => () => {};

/**
 * One button; a press opens a small sheet with every file of the release, the visitor's own system first (D81).
 * The browser opens and closes the sheet itself, so it works without JavaScript too. A release without files
 * has the way to GitHub instead.
 */
export function Downloads({ p, r }: { p: Project; r: Release }) {
  const all = downloads(r.files, p.rpm);
  // the page is built without a visitor, so the first drawing cannot know the system yet
  const own = useSyncExternalStore(never, () => systemIn(navigator.userAgent), () => null) ?? "linux";
  const systems = systemsOf(all).sort((a, b) => Number(b === own) - Number(a === own));
  if (!systems.length)
    return (
      <a className="button" href={`${repoUrl(p)}/releases/latest`}>
        Get {r.version}
      </a>
    );
  const id = `get-${p.repo}`;
  const warns = p.unsigned ? systems.filter((s) => s !== "linux").map((s) => SYSTEMS[s]).sort((a, b) => b.localeCompare(a)) : [];
  return (
    <>
      <button type="button" className="button get" popoverTarget={id} style={{ anchorName: `--${id}` } as CSSProperties}>
        Download {icons.down}
      </button>
      <div id={id} popover="auto" role="group" className="sheet" aria-label={`Download ${p.name} ${r.version}`} style={{ positionAnchor: `--${id}` } as CSSProperties}
        // the windows behind don't turn while one chooses here
        onPointerMove={(e) => e.stopPropagation()}
      >
        {systems.map((s) => (
          <ul key={s} aria-label={SYSTEMS[s]}>
            {all[s]!.map((d, i) => (
              <li key={d.files[0].name}>
                <a href={urlOf(p, r, d)}>
                  <span className="sheet-icon">{i === 0 && icons[s]}</span>
                  <b>{d.label}</b>{" "}
                  <span>
                    {/* "AppImage" says its kind already */}
                    {d.ending.slice(1).toLowerCase() !== d.label.toLowerCase() && `${d.ending}, `}
                    {d.files.length > 1 ? `${d.files.length} packages` : d.files[0].size}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ))}
        {p.guide && (
          <p>
            {warns.length > 0 && `The app isn’t signed, so ${warns.join(" and ")} ${warns.length > 1 ? "warn" : "warns"} before the first start. `}
            <a href={p.guide}>How to install</a>
          </p>
        )}
      </div>
    </>
  );
}
