import { useState } from "react";
import { accents, theme, themeName, type Variant } from "../theme/mykde";
import { useDesktop } from "../desktop/store";

/** System Settings › Global Theme, as drawn in S2: my-kde's 40 themes, applied with Apply (D11). */
export function Settings() {
  const variant = useDesktop((s) => s.variant);
  const accent = useDesktop((s) => s.accent);
  const dock = useDesktop((s) => s.dock);
  const applied = { variant, accent, dock };
  const setTheme = useDesktop((s) => s.setTheme);
  const [pending, setPending] = useState<{ variant?: Variant; accent?: string; dock?: boolean }>({});
  const [query, setQuery] = useState("");
  const p = { ...applied, ...pending };
  const changed = p.variant !== applied.variant || p.accent !== applied.accent || p.dock !== applied.dock;
  const pages = ["Global Theme", "Wallpaper", "About this site"].filter((n) =>
    n.toLowerCase().includes(query.trim().toLowerCase()),
  );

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
          <button key={n} type="button" className="side-item" aria-current={n === "Global Theme" ? "page" : undefined}>
            {n}
          </button>
        ))}
      </aside>
      <div className="settings-main">
        <div className="settings-page">
          <div>
            <h2>Global Theme</h2>
            <p className="soft">Ubuntu's ten accent colours, dark and light, each with a Dock edition: 40 themes.</p>
          </div>
          <div className="settings-row">
            <div className="segmented" role="group" aria-label="Variant">
              {(["dark", "light"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={p.variant === v}
                  onClick={() => setPending({ ...pending, variant: v })}
                >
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
      </div>
    </div>
  );
}
