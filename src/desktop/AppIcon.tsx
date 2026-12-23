import { useEffect } from "react";
import { APPS, type AppId } from "./apps";
import { Glyph } from "./Glyph";
import { useDesktop } from "./store";

function iconUrl(name: string, variant: string, accent: string): string {
  return `/mykde/icons/${name.startsWith("folder") ? `${variant}/${accent}` : variant}/${name}.svg`;
}

/** An Ion icon of the current variant (D18); a folder is of the accent too, as my-kde's are. */
export function Icon({ name, size }: { name: string; size: number }) {
  const variant = useDesktop((s) => s.variant);
  const accent = useDesktop((s) => s.accent);
  return <img src={iconUrl(name, variant, accent)} alt="" width={size} height={size} draggable={false} />;
}

/** The icons a menu needs the moment it opens, fetched ahead of it once the desktop stands. */
export function useIconsAhead(names: string[]) {
  const variant = useDesktop((s) => s.variant);
  const accent = useDesktop((s) => s.accent);
  useEffect(() => {
    for (const n of names) new Image().src = iconUrl(n, variant, accent);
  }, [names, variant, accent]);
}

/** my-kde's icon on the site (D52): the theme's own mark, white, in a frame of the accent. */
function MyKdeMark({ size }: { size: number }) {
  return (
    <span className="mykde-mark" aria-hidden="true" style={{ width: size, height: size, borderRadius: size / 4 }}>
      <Glyph name="my-kde-mark" size={Math.round(size * 0.62)} />
    </span>
  );
}

/** An app's icon at a size. */
export function AppIcon({ app, size }: { app: AppId; size: number }) {
  const icon = APPS[app].icon;
  return icon ? <Icon name={icon} size={size} /> : <MyKdeMark size={size} />;
}
