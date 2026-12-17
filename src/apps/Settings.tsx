import { useState } from "react";
// named imports: Vite keeps only these two fields of package.json in the bundle
import { dependencies, license } from "../../package.json";
import release from "../generated/release.json";
import { accents, theme, themeName, type Variant } from "../theme/mykde";
import { useDesktop, WALLPAPER, type Fill, type Wallpaper } from "../desktop/store";
import { AppIcon } from "../desktop/AppIcon";
import { Glyph } from "../desktop/Glyph";
import { ABOUT_ME } from "./aboutMe";
import { openUrl } from "./links";
import { PAGES, useSettings } from "./settingsStore";

/** System Settings (D11): Global Theme (S2), Wallpaper (D34) and About this site (D35). */
export function Settings() {
  const page = useSettings((s) => s.page);
  const go = useSettings((s) => s.go);
  const [query, setQuery] = useState("");
  const pages = PAGES.filter((n) => n.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="settings">
      <aside className="settings-side">
        <label>
          <span className="visually-hidden">Search</span>
          <input
            className="field"
            type="search"
            placeholder="Search…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {pages.map((n) => (
          <button
            key={n}
            type="button"
            className="side-item"
            aria-current={n === page ? "page" : undefined}
            onClick={() => go(n)}
          >
            {n}
          </button>
        ))}
      </aside>
      <div className="settings-main">
        {page === "Global Theme" && <GlobalTheme />}
        {page === "Wallpaper" && <WallpaperPage />}
        {page === "About this site" && <AboutPage />}
      </div>
    </div>
  );
}

/** Global Theme, as drawn in S2: my-kde's 40 themes, applied with Apply. */
function GlobalTheme() {
  const variant = useDesktop((s) => s.variant);
  const accent = useDesktop((s) => s.accent);
  const dock = useDesktop((s) => s.dock);
  const applied = { variant, accent, dock };
  const setTheme = useDesktop((s) => s.setTheme);
  const [pending, setPending] = useState<{ variant?: Variant; accent?: string; dock?: boolean }>({});
  const p = { ...applied, ...pending };
  const changed = p.variant !== applied.variant || p.accent !== applied.accent || p.dock !== applied.dock;

  return (
    <>
      <div className="settings-page">
        <div>
          <h2>Global Theme</h2>
          <p className="soft">Ubuntu's ten accent colours, dark and light, each with a Dock edition: 40 themes.</p>
        </div>
        <div className="settings-row">
          <div className="segmented" role="group" aria-label="Variant">
            {(["dark", "light"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={p.variant === v} onClick={() => setPending({ ...pending, variant: v })}>
                {v === "dark" ? "Dark" : "Light"}
              </button>
            ))}
          </div>
          <button
            type="button"
            role="switch"
            className="switch"
            aria-checked={p.dock}
            onClick={() => setPending({ ...pending, dock: !p.dock })}
          >
            <span className="switch-track">
              <span className="switch-knob" />
            </span>
            Dock edition
          </button>
        </div>
        <div className="themes" role="radiogroup" aria-label="Accent colour">
          {accents.map((a) => {
            const t = theme(p.variant, a);
            const c = t.colors;
            return (
              <button
                key={a}
                type="button"
                role="radio"
                className="theme"
                aria-checked={a === p.accent}
                onClick={() => setPending({ ...pending, accent: a })}
              >
                <span className="theme-preview">
                  <span style={{ left: 0, top: 0, right: 0, height: "9%", background: c.bg1 }} />
                  {p.dock && <span style={{ left: 0, top: "9%", bottom: 0, width: "9%", background: c.bg1 }} />}
                  <span style={{ left: "22%", top: "24%", width: "62%", height: "58%", background: c.bg2 }}>
                    <span className="mark" style={{ left: "10%", top: "22%", width: "46%", height: "12%", background: c.selection }} />
                    <span className="mark" style={{ right: "10%", bottom: "14%", width: "30%", height: "16%", background: c.control_fill }} />
                  </span>
                </span>
                <span className="theme-name">{t.accentLabel}</span>
              </button>
            );
          })}
        </div>
        <p className="soft" style={{ margin: "auto 0 0" }}>
          Selected: <b style={{ color: "var(--fg)" }}>{themeName(theme(p.variant, p.accent), p.dock)}</b>
        </p>
      </div>
      <div className="settings-foot">
        <button type="button" className="button" onClick={() => setPending({})}>
          Reset
        </button>
        <button
          type="button"
          className={"button" + (changed ? " primary" : "")}
          disabled={!changed}
          onClick={() => {
            setTheme(p);
            setPending({});
          }}
        >
          Apply
        </button>
      </div>
    </>
  );
}

/** Plasma's fill modes, in the order and with the words of org.kde.image's Positioning list (Plasma 6.8). */
export const FILLS: { fill: Fill; label: string }[] = [
  { fill: "crop", label: "Scaled and cropped" },
  { fill: "stretch", label: "Scaled" },
  { fill: "fit", label: "Scaled, keep proportions" },
  { fill: "pad", label: "Centered" },
];

/** Wallpaper (D34, reference/15): Image or Plain Color, how the image fills the screen; Defaults, Reset, Apply. */
function WallpaperPage() {
  const applied = useDesktop((s) => s.wallpaper);
  const setWallpaper = useDesktop((s) => s.setWallpaper);
  const [pending, setPending] = useState<Wallpaper | null>(null);
  const w = pending ?? applied;
  const edit = (patch: Partial<Wallpaper>) => setPending({ ...w, ...patch });
  const same = (a: Wallpaper, b: Wallpaper) => JSON.stringify(a) === JSON.stringify(b);
  const changed = !same(w, applied);
  const surround = w.type === "image" && (w.fill === "fit" || w.fill === "pad");

  return (
    <>
      <div className="settings-page wallpaper-page">
        <h2 className="page-title">Wallpaper</h2>
        <div className="form">
          <label htmlFor="wp-type">Wallpaper type:</label>
          <select
            id="wp-type"
            className="combo"
            value={w.type}
            onChange={(e) => edit({ type: e.target.value as Wallpaper["type"] })}
          >
            <option value="image">Image</option>
            <option value="color">Plain Color</option>
          </select>
          {w.type === "image" ? (
            <>
              <label htmlFor="wp-fill">Positioning:</label>
              <select id="wp-fill" className="combo" value={w.fill} onChange={(e) => edit({ fill: e.target.value as Fill })}>
                {FILLS.map((f) => (
                  <option key={f.fill} value={f.fill}>
                    {f.label}
                  </option>
                ))}
              </select>
              {surround && (
                <>
                  <span className="form-label" id="wp-back">
                    Background:
                  </span>
                  <div className="form-radios" role="radiogroup" aria-labelledby="wp-back">
                    <label>
                      <input type="radio" name="wp-back" checked={w.blur} onChange={() => edit({ blur: true })} /> Blur
                    </label>
                    <label>
                      <input type="radio" name="wp-back" checked={!w.blur} onChange={() => edit({ blur: false })} /> Solid
                      color
                    </label>
                    <input
                      type="color"
                      className="color-button"
                      aria-label="Select Background Color"
                      value={w.back}
                      onChange={(e) => edit({ back: e.target.value, blur: false })}
                    />
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <label htmlFor="wp-color">Color:</label>
              <input
                id="wp-color"
                type="color"
                className="color-button"
                value={w.color}
                onChange={(e) => edit({ color: e.target.value })}
              />
            </>
          )}
        </div>
        {w.type === "image" && (
          <>
            <div className="section-bar">Images</div>
            <div className="wallpapers">
              <button type="button" className="wallpaper-tile" aria-pressed="true">
                <span className="wallpaper-thumb" aria-hidden="true" />
                <span>{release.wallpaper.name}</span>
                <span className="wallpaper-author">{release.wallpaper.author}</span>
              </button>
            </div>
          </>
        )}
      </div>
      <div className="settings-foot">
        <button type="button" className="button" style={{ marginRight: "auto" }} disabled={same(w, WALLPAPER)} onClick={() => setPending(WALLPAPER)}>
          Defaults
        </button>
        <button type="button" className="button" disabled={!changed} onClick={() => setPending(null)}>
          Reset
        </button>
        <button
          type="button"
          className={"button" + (changed ? " primary" : "")}
          disabled={!changed}
          onClick={() => {
            setWallpaper(w);
            setPending(null);
          }}
        >
          Apply
        </button>
      </div>
    </>
  );
}

/** What About this site lists, as label and value, in the order it shows them (D35). */
export function aboutDetails(): { group: string; rows: [string, string][] }[] {
  const d = dependencies;
  return [
    {
      group: "Software",
      rows: [
        ["my-kde Version", release.version],
        ["Astro Version", d.astro],
        ["React Version", d.react],
        ["Shiki Version", d.shiki],
      ],
    },
    {
      group: "Licences",
      rows: [
        ["Site", license],
        ["Ubuntu Sans, Ubuntu Sans Mono", "Ubuntu Font Licence"],
        ["Yaru icons", "CC BY-SA 4.0"],
      ],
    },
  ];
}

/** About this site, after Plasma's About this System (D35, reference/16), without the Fedora logo (D14). */
function AboutPage() {
  const groups = aboutDetails();
  const copy = () => {
    const text = groups.map((g) => g.rows.map(([k, v]) => `${k}: ${v}`).join("\n")).join("\n\n");
    void navigator.clipboard?.writeText(text);
  };
  return (
    <div className="settings-page about-page">
      <div className="page-head">
        <h2 className="page-title">About this site</h2>
        <button type="button" className="text-button" onClick={copy}>
          <Glyph name="edit-copy" /> Copy Details
        </button>
      </div>
      <div className="about">
        <div className="about-head">
          <AppIcon app="mykde" size={64} />
          <div>
            <div className="about-name">doguspeynirci.com</div>
            <div className="soft">A KDE Plasma desktop that runs in the browser, dressed in my-kde.</div>
            <a
              href="https://github.com/dogusp/my-site"
              onClick={(e) => {
                e.preventDefault();
                openUrl(e.currentTarget.href);
              }}
            >
              https://github.com/dogusp/my-site
            </a>
          </div>
        </div>
        {groups.map((g) => (
          <section key={g.group} aria-label={g.group}>
            <h3>{g.group}</h3>
            <dl>
              {g.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}:</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        {ABOUT_ME.length > 0 && (
          <section aria-label="About me">
            <h3>About me</h3>
            {ABOUT_ME.map((p) => (
              <p key={p} className="about-me">
                {p}
              </p>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
