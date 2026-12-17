import { glyphs, type GlyphName } from "../generated/glyphs";
export type { GlyphName };

/** A symbolic icon from my-kde's build, drawn in the text colour. */
export function Glyph({ name, size = 16 }: { name: GlyphName; size?: number }) {
  const g = glyphs[name];
  return (
    <svg width={size} height={size} viewBox={g.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: g.body }} />
  );
}
