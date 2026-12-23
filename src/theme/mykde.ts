/**
 * my-kde, the source of every colour, font and icon on the site (D9, D18).
 *
 * src/generated/themes.json comes from my-kde's own tools/build.py (load_palette) at the pinned release:
 * every theme it builds, eight accents in dark and light, with the accent tokens it derives.
 */
import data from "../generated/themes.json";

export type Variant = "dark" | "light";
export type ThemeKey = keyof typeof data.themes;
export type Colours = (typeof data.themes)["dark-blue"]["colors"];
export type Theme = (typeof data.themes)["dark-blue"];

/** The my-kde release the site shows. */
export const version: string = data.version;

/** macOS's eight accents in my-kde's order; blue is the default. */
export const accents: readonly string[] = data.accents;
export const defaultAccent: string = data.default;

/** How strongly a control lifts when pointed at (hover) and while pressed or open (press). */
export const state = data.state;
export const radius = data.radius;
export const panel = data.panel;

/** One theme: a variant and an accent. An accent my-kde does not have falls back to the default. */
export function theme(variant: Variant, accent: string): Theme {
  const themes = data.themes as Record<string, Theme>;
  return themes[`${variant}-${accent}`] ?? themes[`${variant}-${data.default}`];
}

/** "#rrggbb" at an opacity, as CSS. */
export function alpha(hex: string, a: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** A pill at rest, the clock's and a task's: the text colour at 0.05, written so in my-kde's QML. */
const PILL = 0.05;

/** The theme as CSS custom properties, set on the desktop's root. */
export function cssVars(t: Theme): Record<string, string> {
  const c = t.colors;
  const vars: Record<string, string> = {};
  for (const [name, value] of Object.entries(c)) vars["--" + name.replaceAll("_", "-")] = value;
  t.ansi.normal.forEach((v, i) => (vars[`--ansi-${i}`] = v));
  t.ansi.bright.forEach((v, i) => (vars[`--ansi-${i + 8}`] = v));
  vars["--panel"] = alpha(c.bg0, t.opacity.panel);
  vars["--popup"] = alpha(c.raised, t.opacity.popup);
  // Konsole's background is the editor colour at the terminal's opacity (tools/build.py, konsole)
  vars["--terminal"] = alpha(c.editor, t.opacity.terminal);
  vars["--hover"] = alpha(c.fg, state.hover);
  vars["--press"] = alpha(c.fg, state.press);
  vars["--focus"] = alpha(c.accent, state.focus);
  // the shell's own steps (my-kde's plasmoids): tiles, pills, window buttons, secondary text
  vars["--tile"] = alpha(c.fg, state.tile);
  vars["--pill"] = alpha(c.fg, PILL);
  vars["--pill-active"] = alpha(c.fg, state.task_active);
  vars["--title-button"] = alpha(c.fg, state.title_button);
  vars["--secondary"] = alpha(c.fg, state.secondary);
  return vars;
}
