/**
 * my-kde, the source of every colour, font and icon on the site (D9, D18).
 *
 * The palette is read from the my-kde submodule, pinned to a release tag; `npm run theme` runs
 * my-kde's own tools/build.py first, so the generated files under vendor/my-kde/build match it.
 */
import palette from "../../vendor/my-kde/palette/my-kde.json";

export type Variant = "dark" | "light";

/** The colour names both variants share (bg0 to bg3, header, border, fg, muted and the rest). */
export type ColourName = keyof typeof palette.colors;

export type Colours = Record<ColourName, string>;

/** The palette's colours for a variant: dark is the palette's base, light overrides it. */
export function colours(variant: Variant): Colours {
  if (variant === "dark") return { ...palette.colors };
  return { ...palette.colors, ...palette.variants.light.colors };
}

/** The palette's version: the my-kde release the site shows. */
export const version: string = palette.version;

/** Ubuntu's ten accents in my-kde's order, with the default (blue) named apart. */
export const accents = {
  default: palette.accents.default,
  names: Object.keys(palette.accents.colors),
  label: (name: string): string => (palette.accents.names as Record<string, string>)[name] ?? name,
};
