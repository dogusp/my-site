import { APPS, type AppId } from "./apps";
import { useDesktop } from "./store";

/** An Ion icon of the current variant (D18). */
export function Icon({ name, size }: { name: string; size: number }) {
  const variant = useDesktop((s) => s.variant);
  return <img src={`/mykde/icons/${variant}/${name}.svg`} alt="" width={size} height={size} draggable={false} />;
}

/**
 * my-kde's interim mark, as drawn on the approved boards: a window with a bar and a dock on the accent.
 * It gives way to my-kde's own icon in Ion's frame when my-kde ships it (X1, D21).
 */
function MyKdeMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <rect width="56" height="56" rx="14" fill="var(--control-fill)" />
      <rect x="10" y="12" width="36" height="4" rx="1" fill="#ffffff" />
      <rect x="10" y="19" width="6" height="25" rx="1.5" fill="#ffffff" opacity=".7" />
      <rect x="19" y="19" width="27" height="25" rx="3" fill="#ffffff" />
    </svg>
  );
}

/** An app's icon at a size. */
export function AppIcon({ app, size }: { app: AppId; size: number }) {
  const icon = APPS[app].icon;
  return icon ? <Icon name={icon} size={size} /> : <MyKdeMark size={size} />;
}
